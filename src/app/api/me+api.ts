import { getSessionUser } from "@/server/auth";
import { upsertProfile } from "@/server/profiles";

// GET /api/me: the signed-in user and their profile (created on first call).
export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const profile = await upsertProfile(user);
  return Response.json({
    user: { id: user.id, email: user.email, name: user.name },
    profile: {
      styles: profile.styles,
      colors: profile.colors,
      occasions: profile.occasions,
      onboardedAt: profile.onboardedAt,
    },
  });
}
