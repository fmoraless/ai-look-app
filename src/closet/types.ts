// Shared by the app and the API routes. Keep these lists in sync with the
// Gemini response schema in src/server/ai/detect-items.ts.

export const CATEGORIES = [
  "top",
  "bottom",
  "dress",
  "outerwear",
  "shoes",
  "bag",
  "accessory",
  "jewelry",
  "hat",
  "other",
] as const;

export const VIEWS = ["front", "side"] as const;

export type Category = (typeof CATEGORIES)[number];
export type View = (typeof VIEWS)[number];

// [ymin, xmin, ymax, xmax], each 0-1000 relative to the photo.
export type Box = [number, number, number, number];

export type DetectedItem = {
  name: string;
  category: Category;
  color: string;
  view: View;
  productId: string | null;
  box: Box;
};

export type ClosetItem = {
  id: string;
  name: string;
  category: Category;
  color: string;
  view: View;
  productId: string | null;
  box: Box;
  // Short-lived signed link to the cropped image.
  imageUrl: string;
  createdAt: string;
};
