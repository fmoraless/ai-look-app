import { getSessionUser } from "@/server/auth";
import { closetImageKey, uploadUrl } from "@/server/storage";

const MAX_FILES_PER_REQUEST = 20;

// POST /api/closet/uploads: mints one item id per garment and a presigned PUT
// link for its view slot (closet/{userId}/{itemId}/{view}.png). The device uploads
// straight to storage; the file never passes through here.
export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    views?: unknown;
  } | null;
  const views = body?.views;
  if (
    !Array.isArray(views) ||
    views.length < 1 ||
    views.length > MAX_FILES_PER_REQUEST ||
    views.some((view) => view !== "front" && view !== "side")
  ) {
    return Response.json(
      {
        message: `views must be 1 to ${MAX_FILES_PER_REQUEST} entries of "front" or "side".`,
      },
      { status: 400 },
    );
  }

  const uploads = await Promise.all(
    (views as ("front" | "side")[]).map(async (view) => {
      const itemId = globalThis.crypto.randomUUID();
      const key = closetImageKey(user.id, itemId, view);
      return { itemId, view, url: await uploadUrl(key, "image/png") };
    }),
  );
  return Response.json({ uploads });
}
