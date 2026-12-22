import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Photo } from "@/lib/sample-data";

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull().unique(),
  /** Categories with a photo get a tile on the homepage. */
  photo: jsonb("photo").$type<Photo>(),
});

export const products = pgTable(
  "products",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    detail: text("detail").notNull(),
    description: text("description").notNull(),
    label: text("label"),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    /** US cents. */
    priceCents: integer("price_cents").notNull(),
    /** Units available. 0 means sold out. */
    stock: integer("stock").notNull().default(0),
    details: text("details").array().notNull(),
    /** Main photo, then the card's hover photo, then product page only. */
    photos: jsonb("photos").$type<[Photo, ...Photo[]]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("products_category_id_idx").on(table.categoryId),
    check("products_price_cents_check", sql`${table.priceCents} >= 0`),
    check("products_stock_check", sql`${table.stock} >= 0`),
    check(
      "products_photos_check",
      sql`jsonb_array_length(${table.photos}) > 0`,
    ),
  ],
);
