import { sql } from "drizzle-orm";

import type { SessionUser } from "@/server/auth";
import { db } from "@/server/db/client";
import { profiles } from "@/server/db/schema";
import { fabrics, occasions, styles } from "@/onboarding/data";

// Creates the profile row on first sign-in and refreshes email/name after.
export async function upsertProfile(user: SessionUser) {
  const [row] = await db
    .insert(profiles)
    .values({ id: user.id, email: user.email, name: user.name })
    .onConflictDoUpdate({
      target: profiles.id,
      set: {
        email: user.email,
        name: user.name,
        updatedAt: sql`now()`,
      },
    })
    .returning();
  return row;
}

export type OnboardingInput = {
  styles: string[];
  colors: string[];
  occasions: string[];
};

type ParseResult =
  { ok: true; value: OnboardingInput } | { ok: false; message: string };

const allowed = {
  styles: new Set(styles.map((item) => item.id)),
  colors: new Set(fabrics.map((item) => item.id)),
  occasions: new Set(occasions.map((item) => item.id)),
};

// Accepts only known ids, de-duplicated. Anything else is rejected so the
// database never stores arbitrary strings.
export function parseOnboarding(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Body must be a JSON object." };
  }
  const input = body as Record<string, unknown>;
  const value = {} as OnboardingInput;

  for (const key of ["styles", "colors", "occasions"] as const) {
    const list = input[key];
    if (!Array.isArray(list) || list.some((id) => typeof id !== "string")) {
      return { ok: false, message: `${key} must be an array of strings.` };
    }
    const unknown = list.find((id) => !allowed[key].has(id));
    if (unknown !== undefined) {
      return { ok: false, message: `Unknown ${key} id: ${unknown}` };
    }
    value[key] = [...new Set(list as string[])];
  }
  return { ok: true, value };
}
