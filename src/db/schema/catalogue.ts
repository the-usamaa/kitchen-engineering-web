import {
  type AnySQLiteColumn,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { AVAILABILITIES, CTA_MODES, DEFAULT_CURRENCY, PRICE_DISPLAYS } from "@/config/constants";
import type { Specification } from "@/lib/validation/catalogue";
import { contentColumns, id, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const productCategories = sqliteTable(
  "product_categories",
  {
    id: id(),
    name: text().notNull(),
    ...contentColumns,
    // Max two levels (MAX_CATEGORY_DEPTH), enforced in the write layer.
    parentId: integer().references((): AnySQLiteColumn => productCategories.id, {
      onDelete: "restrict",
    }),
    description: text(),
    imageId: integer().references(() => media.id, { onDelete: "set null" }),
    sortOrder: integer().notNull().default(0),
    authorId: integer().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("product_categories_slug_idx").on(t.slug),
    index("product_categories_parent_id_idx").on(t.parentId),
    index("product_categories_status_published_idx").on(t.status, t.publishedAt),
    index("product_categories_deleted_at_idx").on(t.deletedAt),
  ],
);

export const products = sqliteTable(
  "products",
  {
    id: id(),
    title: text().notNull(),
    ...contentColumns,
    sku: text().unique(),
    brand: text(),
    model: text(),
    categoryId: integer()
      .notNull()
      .references(() => productCategories.id, { onDelete: "restrict" }),
    shortDescription: text(),
    description: text(),
    // Ordered media ids; the first is the primary image.
    imageIds: text({ mode: "json" }).$type<number[]>().notNull().default([]),
    specifications: text({ mode: "json" }).$type<Specification[]>().notNull().default([]),
    features: text({ mode: "json" }).$type<string[]>().notNull().default([]),
    documentIds: text({ mode: "json" }).$type<number[]>().notNull().default([]),
    // Whole rupees. A fixed price is stored as min === max.
    priceMin: integer(),
    priceMax: integer(),
    currency: text().notNull().default(DEFAULT_CURRENCY),
    priceDisplay: text({ enum: PRICE_DISPLAYS }).notNull().default("on_request"),
    availability: text({ enum: AVAILABILITIES }).notNull().default("in_stock"),
    relatedProductIds: text({ mode: "json" }).$type<number[]>().notNull().default([]),
    featured: integer({ mode: "boolean" }).notNull().default(false),
    sortOrder: integer().notNull().default(0),
    ctaMode: text({ enum: CTA_MODES }).notNull().default("enquiry_and_whatsapp"),
    externalUrl: text(),
    authorId: integer().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("products_slug_idx").on(t.slug),
    index("products_category_id_idx").on(t.categoryId),
    index("products_status_published_idx").on(t.status, t.publishedAt),
    index("products_featured_sort_idx").on(t.featured, t.sortOrder),
    index("products_deleted_at_idx").on(t.deletedAt),
  ],
);

/** Secondary categories (`extra_category_ids` in docs/02) as a join table so listings can filter on them. */
export const productExtraCategories = sqliteTable(
  "product_extra_categories",
  {
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: integer()
      .notNull()
      .references(() => productCategories.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.categoryId] }),
    index("product_extra_categories_category_id_idx").on(t.categoryId),
  ],
);
