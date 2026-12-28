import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as FileSystem from "expo-file-system/legacy";

import type { Box, ClosetItem, DetectedItem } from "@/closet/types";
import { ApiError, apiFetch } from "@/lib/api";

// Photo -> garments. Each stage is a separate function so the screen can
// retry from the step that failed without asking the model again.

const ANALYSIS_WIDTH = 1536;
// Extra room around each box, as a fraction of the photo, so edges are not cut.
const CROP_PADDING = 0.02;

export type PreparedPhoto = {
  uri: string;
  base64: string;
  width: number;
  height: number;
};

export type Analysis = {
  photo: PreparedPhoto;
  items: DetectedItem[];
};

export type CroppedItem = { item: DetectedItem; uri: string };

export type Stage = "analyzing" | "cropping" | "uploading" | "saving";

export class NoItemsError extends Error {
  constructor() {
    super(
      "We couldn't find any clothing in this photo. Try a photo that shows the whole outfit.",
    );
  }
}

// Shown to the user for any failure in the pipeline.
export function pipelineErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof NoItemsError) {
    return error.message;
  }
  return "Check your connection and try again.";
}

export async function prepareOutfitPhoto(uri: string): Promise<PreparedPhoto> {
  const saved = await ImageManipulator.manipulate(uri)
    .resize({ width: ANALYSIS_WIDTH })
    .renderAsync()
    .then((ref) =>
      ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.85, base64: true }),
    );
  if (!saved.base64) throw new Error("Could not read the photo.");
  return {
    uri: saved.uri,
    base64: saved.base64,
    width: saved.width,
    height: saved.height,
  };
}

export async function analyzeOutfitPhoto(
  token: string,
  photo: PreparedPhoto,
): Promise<Analysis> {
  const { items } = await apiFetch<{ items: DetectedItem[] }>(
    "/api/outfits/analyze",
    {
      method: "POST",
      body: { image: photo.base64, mimeType: "image/jpeg" },
      token,
    },
  );
  if (items.length === 0) throw new NoItemsError();
  return { photo, items };
}

// Converts a 0-1000 box into pixels and crops the photo with padding.
export async function cropItem(
  photo: PreparedPhoto,
  box: Box,
): Promise<string> {
  const [ymin, xmin, ymax, xmax] = box.map((n) => n / 1000);
  const top = Math.max(0, ymin - CROP_PADDING);
  const left = Math.max(0, xmin - CROP_PADDING);
  const bottom = Math.min(1, ymax + CROP_PADDING);
  const right = Math.min(1, xmax + CROP_PADDING);

  const originX = Math.round(left * photo.width);
  const originY = Math.round(top * photo.height);
  const width = Math.min(
    photo.width - originX,
    Math.round((right - left) * photo.width),
  );
  const height = Math.min(
    photo.height - originY,
    Math.round((bottom - top) * photo.height),
  );

  const ref = await ImageManipulator.manipulate(photo.uri)
    .crop({ originX, originY, width, height })
    .renderAsync();
  const saved = await ref.saveAsync({ format: SaveFormat.PNG });
  return saved.uri;
}

export async function cropAll(analysis: Analysis): Promise<CroppedItem[]> {
  const cropped: CroppedItem[] = [];
  for (const item of analysis.items) {
    cropped.push({ item, uri: await cropItem(analysis.photo, item.box) });
  }
  return cropped;
}

// Each garment gets its own item id from the server. The crop is stored in the
// slot for its detected view (front or side).
type Uploaded = {
  item: DetectedItem;
  itemId: string;
  view: DetectedItem["view"];
};

export async function uploadCropped(
  token: string,
  cropped: CroppedItem[],
): Promise<Uploaded[]> {
  const { uploads } = await apiFetch<{
    uploads: { itemId: string; view: DetectedItem["view"]; url: string }[];
  }>("/api/closet/uploads", {
    method: "POST",
    body: { views: cropped.map(({ item }) => item.view) },
    token,
  });

  const results: Uploaded[] = [];
  for (let index = 0; index < cropped.length; index++) {
    const { item, uri } = cropped[index];
    const upload = uploads[index];
    const response = await FileSystem.uploadAsync(upload.url, uri, {
      httpMethod: "PUT",
      headers: { "Content-Type": "image/png" },
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    });
    if (response.status < 200 || response.status >= 300) {
      throw new Error("Upload failed. Try again.");
    }
    results.push({ item, itemId: upload.itemId, view: upload.view });
  }
  return results;
}

export async function saveToCloset(
  token: string,
  uploaded: Uploaded[],
): Promise<ClosetItem[]> {
  const { items } = await apiFetch<{ items: ClosetItem[] }>(
    "/api/closet/items",
    {
      method: "POST",
      token,
      body: {
        items: uploaded.map(({ item, itemId, view }) => ({
          itemId,
          view,
          name: item.name,
          category: item.category,
          color: item.color,
          productId: item.productId,
          box: item.box,
        })),
      },
    },
  );
  return items;
}

// Runs crop -> upload -> save for an analysis that already succeeded.
export async function addAnalyzedItems(
  token: string,
  analysis: Analysis,
  onStage: (stage: Stage) => void,
): Promise<ClosetItem[]> {
  onStage("cropping");
  const cropped = await cropAll(analysis);
  onStage("uploading");
  const uploaded = await uploadCropped(token, cropped);
  onStage("saving");
  return saveToCloset(token, uploaded);
}
