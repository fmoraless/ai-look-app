import { sql } from "drizzle-orm";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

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

// One garment cropped from an outfit photo. The image itself lives in CloudHike
// Storage (private bucket); we keep its object key, not a link, because presigned
// links expire. Read routes sign a fresh link for each response.
export const closetItems = pgTable("closet_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  color: text("color").notNull(),
  view: text("view").notNull(),
  // Catalog match from detection. There is no catalog yet, so this stays null.
  productId: text("product_id"),
  imageKey: text("image_key").notNull(),
  // Normalized [ymin, xmin, ymax, xmax] on a 0-1000 grid, as returned by the model.
  box: integer("box").array().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
