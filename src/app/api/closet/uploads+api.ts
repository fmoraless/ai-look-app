import { getSessionUser } from "@/server/auth";
import { newClosetKey, uploadUrl } from "@/server/storage";

const MAX_FILES_PER_REQUEST = 20;

// POST /api/closet/uploads: presigned PUT links, one per cropped garment.
// The device uploads straight to storage; the file never passes through here.
export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    count?: unknown;
  } | null;
  const count = body?.count;
  if (
    typeof count !== "number" ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > MAX_FILES_PER_REQUEST
  ) {
    return Response.json(
      { message: `count must be 1 to ${MAX_FILES_PER_REQUEST}.` },
      { status: 400 },
    );
  }

  const uploads = await Promise.all(
    Array.from({ length: count }, async () => {
      const key = newClosetKey(user.id);
      return { key, url: await uploadUrl(key, "image/png") };
    }),
  );
  return Response.json({ uploads });
}
