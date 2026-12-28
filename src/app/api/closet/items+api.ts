import { getSessionUser } from "@/server/auth";
import {
  listClosetItems,
  parseSaveInput,
  saveClosetItems,
} from "@/server/closet";

// GET /api/closet: the user's garments, newest first, with fresh image links.
export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  return Response.json({ items: await listClosetItems(user.id) });
}

// POST /api/closet/items: saves garments whose images are already uploaded.
export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parseSaveInput(body, user.id);
  if (!parsed.ok) {
    return Response.json({ message: parsed.message }, { status: 400 });
  }
  const items = await saveClosetItems(user.id, parsed.value);
  return Response.json({ items }, { status: 201 });
}
