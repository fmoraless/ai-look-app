ALTER TABLE "closet_items" ADD COLUMN "front_image_key" text;--> statement-breakpoint
ALTER TABLE "closet_items" ADD COLUMN "side_image_key" text;--> statement-breakpoint
-- Keep existing garments: their current object key moves to the slot of its view.
-- Old objects keep their original paths; only new items use per-item folders.
UPDATE "closet_items" SET "front_image_key" = "image_key" WHERE "view" = 'front';--> statement-breakpoint
UPDATE "closet_items" SET "side_image_key" = "image_key" WHERE "view" = 'side';--> statement-breakpoint
ALTER TABLE "closet_items" DROP COLUMN "image_key";--> statement-breakpoint
ALTER TABLE "closet_items" ADD CONSTRAINT "closet_items_has_image" CHECK ("closet_items"."front_image_key" IS NOT NULL OR "closet_items"."side_image_key" IS NOT NULL);
