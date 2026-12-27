import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Passwords and sessions live in CloudHike Auth. This table keeps the app's
// own profile data, keyed by the Auth user id.
export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  name: text("name").notNull().default(""),

  // Onboarding preferences: ids from src/onboarding/data.ts.
  styles: text("styles")
    .array()
    .notNull()
    .default(sql`'{}'`),
  colors: text("colors")
    .array()
    .notNull()
    .default(sql`'{}'`),
  occasions: text("occasions")
    .array()
    .notNull()
    .default(sql`'{}'`),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
