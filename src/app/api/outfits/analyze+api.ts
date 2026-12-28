import { getSessionUser } from "@/server/auth";
import { DetectionError, detectItems } from "@/server/ai/detect-items";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);
// Photos are resized on the device before upload, so this is generous.
const MAX_BASE64_CHARS = 4_000_000;

// POST /api/outfits/analyze: finds each garment in an outfit photo.
export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    image?: unknown;
    mimeType?: unknown;
  } | null;
  if (
    typeof body?.image !== "string" ||
    typeof body.mimeType !== "string" ||
    !ALLOWED_TYPES.has(body.mimeType)
  ) {
    return Response.json(
      { message: "Send a JPEG or PNG photo." },
      { status: 400 },
    );
  }
  if (body.image.length > MAX_BASE64_CHARS) {
    return Response.json(
      { message: "That photo is too large." },
      { status: 413 },
    );
  }

  try {
    const items = await detectItems(body.image, body.mimeType);
    return Response.json({ items });
  } catch (error) {
    console.error("[analyze]", error);
    if (error instanceof DetectionError) {
      if (error.status === 401) {
        return Response.json(
          {
            message:
              "The AI key is invalid. Check AI_PROVIDER and its API key in .env.local.",
          },
          { status: 502 },
        );
      }
      if (error.status === 402 || error.status === 429) {
        return Response.json(
          {
            message:
              "The AI service has no credits or hit its rate limit. Check billing, then try again.",
          },
          { status: 502 },
        );
      }
    }
    const message =
      error instanceof DetectionError
        ? "We couldn't analyze this photo. Try again."
        : "Something went wrong. Try again.";
    return Response.json({ message }, { status: 502 });
  }
}
