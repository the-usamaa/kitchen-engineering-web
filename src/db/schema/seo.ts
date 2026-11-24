import { boolean, int, text } from "drizzle-orm/mysql-core";

import { json } from "./columns";
import { media } from "./media";

/** SEO field group (docs/03). Fallbacks are resolved in src/lib/seo, never stored. */
export const seoColumns = () => ({
  seoTitle: text(),
  seoDescription: text(),
  canonicalUrl: text(),
  ogTitle: text(),
  ogDescription: text(),
  ogImageId: int().references(() => media.id, { onDelete: "set null" }),
  robotsIndex: boolean().notNull().default(true),
  robotsFollow: boolean().notNull().default(true),
  focusKeyword: text(),
  // Comma-separated supporting keywords from the SEO plan; for the editors only.
  secondaryKeywords: text(),
  schemaOverride: json<Record<string, unknown>>(),
});
