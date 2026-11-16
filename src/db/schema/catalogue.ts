import {
  type AnyMySqlColumn,
  boolean,
  index,
  int,
  mediumtext,
  mysqlTable,
  primaryKey,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

import {
  AVAILABILITIES,
  type BusinessType,
  CTA_MODES,
  DEFAULT_CURRENCY,
  POWER_SOURCES,
  PRICE_DISPLAYS,
} from "@/config/constants";
import type { ProductFeature, Specification } from "@/lib/validation/catalogue";
import { contentColumns, enumColumn, id, jsonList, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const productCategories = mysqlTable(
  "product_categories",
  {
    id: id(),
    name: text().notNull(),
    ...contentColumns,
    // Max two levels (MAX_CATEGORY_DEPTH), enforced in the write layer.
    parentId: int().references((): AnyMySqlColumn => productCategories.id, {
      onDelete: "restrict",
    }),
    description: text(),
    imageId: int().references(() => media.id, { onDelete: "set null" }),
    sortOrder: int().notNull().default(0),
    authorId: int().references(() => users.id, { onDelete: "set null" }),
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

export const products = mysqlTable(
  "products",
  {
    id: id(),
    title: text().notNull(),
    ...contentColumns,
    sku: varchar({ length: 100 }).unique(),
    brand: text(),
    model: text(),
    categoryId: int()
      .notNull()
      .references(() => productCategories.id, { onDelete: "restrict" }),
    shortDescription: text(),
    // Rich text: up to 50k characters, which can exceed TEXT's 64 KB in utf8mb4.
    description: mediumtext(),
    // Ordered media ids; the first is the primary image.
    imageIds: jsonList<number>(),
    specifications: jsonList<Specification>(),
    // Feature tiles. Rows saved before 2026-11-15 are plain strings; readers normalize them.
    features: jsonList<ProductFeature | string>(),
    overviewHeading: varchar({ length: 120 }),
    overviewIntro: text(),
    // Outside dimensions for the drawing on the product page; whole millimetres and kilograms.
    widthMm: int(),
    depthMm: int(),
    heightMm: int(),
    weightKg: int(),
    dimensionImageId: int().references(() => media.id, { onDelete: "set null" }),
    documentIds: jsonList<number>(),
    // Whole rupees. A fixed price is stored as min === max.
    priceMin: int(),
    priceMax: int(),
    currency: varchar({ length: 3 }).notNull().default(DEFAULT_CURRENCY),
    priceDisplay: enumColumn(PRICE_DISPLAYS).notNull().default("on_request"),
    availability: enumColumn(AVAILABILITIES).notNull().default("in_stock"),
    relatedProductIds: jsonList<number>(),
    // Catalogue filters.
    businessTypes: jsonList<BusinessType>(),
    powerSource: enumColumn(POWER_SOURCES),
    featured: boolean().notNull().default(false),
    sortOrder: int().notNull().default(0),
    ctaMode: enumColumn(CTA_MODES).notNull().default("enquiry_and_whatsapp"),
    externalUrl: text(),
    authorId: int().references(() => users.id, { onDelete: "set null" }),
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
export const productExtraCategories = mysqlTable(
  "product_extra_categories",
  {
    productId: int()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: int()
      .notNull()
      .references(() => productCategories.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.categoryId] }),
    index("product_extra_categories_category_id_idx").on(t.categoryId),
  ],
);
