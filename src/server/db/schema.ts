import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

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

// One garment from an outfit photo. Each item has its own storage folder:
//   closet/{userId}/{itemId}/front.png
//   closet/{userId}/{itemId}/side.png
// A slot is filled from the photo crop when that view was detected. The other
// slot stays null until a view is generated (see docs/decisiones-producto.md).
// We store object keys, not links, because presigned links expire.
export const closetItems = pgTable(
  "closet_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    category: text("category").notNull(),
    color: text("color").notNull(),
    // The view the photo crop shows: "front" or "side".
    view: text("view").notNull(),
    // Catalog match from detection. There is no catalog yet, so this stays null.
    productId: text("product_id"),
    frontImageKey: text("front_image_key"),
    sideImageKey: text("side_image_key"),
    // Normalized [ymin, xmin, ymax, xmax] on a 0-1000 grid, as returned by the model.
    box: integer("box").array().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "closet_items_has_image",
      sql`${table.frontImageKey} IS NOT NULL OR ${table.sideImageKey} IS NOT NULL`,
    ),
  ],
);
