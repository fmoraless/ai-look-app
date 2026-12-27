import { eq } from "drizzle-orm";

import { getSessionUser } from "@/server/auth";
import { db } from "@/server/db/client";
import { profiles } from "@/server/db/schema";
import { parseOnboarding, upsertProfile } from "@/server/profiles";

// PUT /api/onboarding: saves the onboarding preferences and marks onboarding done.
export async function PUT(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parseOnboarding(body);
  if (!parsed.ok) {
    return Response.json({ message: parsed.message }, { status: 400 });
  }

  await upsertProfile(user);
  const [row] = await db
    .update(profiles)
    .set({
      ...parsed.value,
      onboardedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, user.id))
    .returning();

  return Response.json({
    styles: row.styles,
    colors: row.colors,
    occasions: row.occasions,
    onboardedAt: row.onboardedAt,
  });
}
