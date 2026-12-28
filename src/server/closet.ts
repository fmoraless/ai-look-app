import { desc, eq } from "drizzle-orm";

import {
  CATEGORIES,
  VIEWS,
  type Box,
  type Category,
  type ClosetItem,
  type View,
} from "@/closet/types";
import { db } from "@/server/db/client";
import { closetItems } from "@/server/db/schema";
import { closetImageKey, downloadUrl } from "@/server/storage";

const MAX_ITEMS_PER_SAVE = 20;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SaveInput = {
  // Minted by POST /api/closet/uploads. The image key is derived from it on the server.
  itemId: string;
  view: View;
  name: string;
  category: Category;
  color: string;
  productId: string | null;
  box: Box;
}[];

type ParseResult =
  { ok: true; value: SaveInput } | { ok: false; message: string };

function isBox(value: unknown): value is Box {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((n) => Number.isInteger(n) && n >= 0 && n <= 1000)
  );
}

// Checks every field before writing. The client sends item ids and views only;
// image keys are built here, so a user can only ever point at their own folders.
export function parseSaveInput(body: unknown): ParseResult {
  const list = (body as { items?: unknown } | null)?.items;
  if (!Array.isArray(list) || list.length === 0) {
    return { ok: false, message: "items must be a non-empty array." };
  }
  if (list.length > MAX_ITEMS_PER_SAVE) {
    return {
      ok: false,
      message: `Save at most ${MAX_ITEMS_PER_SAVE} items at once.`,
    };
  }

  const value: SaveInput = [];
  for (const raw of list as Record<string, unknown>[]) {
    if (typeof raw.itemId !== "string" || !UUID.test(raw.itemId)) {
      return { ok: false, message: "Invalid item id." };
    }
    if (typeof raw.name !== "string" || !raw.name.trim()) {
      return { ok: false, message: "Each item needs a name." };
    }
    if (!(CATEGORIES as readonly string[]).includes(raw.category as string)) {
      return {
        ok: false,
        message: `Unknown category: ${String(raw.category)}`,
      };
    }
    if (!(VIEWS as readonly string[]).includes(raw.view as string)) {
      return { ok: false, message: `Unknown view: ${String(raw.view)}` };
    }
    if (!isBox(raw.box)) {
      return { ok: false, message: "box must be 4 integers from 0 to 1000." };
    }
    value.push({
      itemId: raw.itemId,
      view: raw.view as View,
      name: raw.name.trim().slice(0, 80),
      category: raw.category as Category,
      color: typeof raw.color === "string" ? raw.color.slice(0, 40) : "",
      productId: typeof raw.productId === "string" ? raw.productId : null,
      box: raw.box,
    });
  }
  return { ok: true, value };
}

export async function saveClosetItems(
  userId: string,
  input: SaveInput,
): Promise<ClosetItem[]> {
  const rows = await db
    .insert(closetItems)
    .values(
      input.map((item) => {
        const key = closetImageKey(userId, item.itemId, item.view);
        return {
          id: item.itemId,
          userId,
          name: item.name,
          category: item.category,
          color: item.color,
          view: item.view,
          productId: item.productId,
          box: item.box,
          // Only the slot for this item's view is filled; the other waits for generation.
          frontImageKey: item.view === "front" ? key : null,
          sideImageKey: item.view === "side" ? key : null,
        };
      }),
    )
    .returning();

  return Promise.all(rows.map(toClosetItem));
}

export async function listClosetItems(userId: string): Promise<ClosetItem[]> {
  const rows = await db
    .select()
    .from(closetItems)
    .where(eq(closetItems.userId, userId))
    .orderBy(desc(closetItems.createdAt));
  return Promise.all(rows.map(toClosetItem));
}

async function toClosetItem(
  row: typeof closetItems.$inferSelect,
): Promise<ClosetItem> {
  return {
    id: row.id,
    name: row.name,
    category: row.category as Category,
    color: row.color,
    view: row.view as View,
    productId: row.productId,
    box: row.box as Box,
    frontImageUrl: row.frontImageKey
      ? await downloadUrl(row.frontImageKey)
      : null,
    sideImageUrl: row.sideImageKey ? await downloadUrl(row.sideImageKey) : null,
    createdAt: row.createdAt.toISOString(),
  };
}
