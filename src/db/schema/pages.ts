import {
  type AnyMySqlColumn,
  index,
  int,
  mysqlTable,
  text,
  uniqueIndex,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

import { CODED_PAGE_KEYS, PAGE_KINDS } from "@/config/constants";
import type { Sections } from "@/lib/validation/blocks";
import { contentColumns, enumColumn, id, json, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const pages = mysqlTable(
  "pages",
  {
    id: id(),
    kind: enumColumn(PAGE_KINDS).notNull(),
    // Set for coded pages only; identifies which field schema validates `fields`.
    key: enumColumn(CODED_PAGE_KEYS).unique(),
    title: text().notNull(),
    ...contentColumns,
    parentId: int().references((): AnyMySqlColumn => pages.id, { onDelete: "set null" }),
    // Generic pages: hero + ordered blocks. Coded pages: named fields (src/config/page-fields.ts).
    heroHeading: text(),
    heroSubheading: text(),
    heroImageId: int().references(() => media.id, { onDelete: "set null" }),
    sections: json<Sections>()
      .notNull()
      .default(sql`(json_array())`),
    fields: json<Record<string, unknown>>()
      .notNull()
      .default(sql`(json_object())`),
    authorId: int().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("pages_slug_idx").on(t.slug),
    index("pages_status_published_idx").on(t.status, t.publishedAt),
    index("pages_parent_id_idx").on(t.parentId),
    index("pages_deleted_at_idx").on(t.deletedAt),
  ],
);
