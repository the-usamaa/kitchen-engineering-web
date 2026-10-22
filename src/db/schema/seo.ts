import { integer, text } from "drizzle-orm/sqlite-core";

import { media } from "./media";

/** SEO field group (docs/03). Fallbacks are resolved in src/lib/seo, never stored. */
export const seoColumns = () => ({
  seoTitle: text(),
  seoDescription: text(),
  canonicalUrl: text(),
  ogTitle: text(),
  ogDescription: text(),
  ogImageId: integer().references(() => media.id, { onDelete: "set null" }),
  robotsIndex: integer({ mode: "boolean" }).notNull().default(true),
  robotsFollow: integer({ mode: "boolean" }).notNull().default(true),
  focusKeyword: text(),
  schemaOverride: text({ mode: "json" }).$type<Record<string, unknown>>(),
});
