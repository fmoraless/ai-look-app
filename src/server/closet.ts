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
import { downloadUrl, isClosetKeyOf } from "@/server/storage";

const MAX_ITEMS_PER_SAVE = 20;

export type SaveInput = {
  imageKey: string;
  name: string;
  category: Category;
  color: string;
  view: View;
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

// Checks every field before writing. Keys must point into this user's folder,
// so a user cannot attach someone else's file to their closet.
export function parseSaveInput(body: unknown, userId: string): ParseResult {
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
    if (
      typeof raw.imageKey !== "string" ||
      !isClosetKeyOf(raw.imageKey, userId)
    ) {
      return { ok: false, message: "Invalid image key." };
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
      imageKey: raw.imageKey,
      name: raw.name.trim().slice(0, 80),
      category: raw.category as Category,
      color: typeof raw.color === "string" ? raw.color.slice(0, 40) : "",
      view: raw.view as View,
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
    .values(input.map((item) => ({ ...item, userId })))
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
    imageUrl: await downloadUrl(row.imageKey),
    createdAt: row.createdAt.toISOString(),
  };
}
