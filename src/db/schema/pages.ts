import {
  type AnySQLiteColumn,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { CODED_PAGE_KEYS, PAGE_KINDS } from "@/config/constants";
import type { Sections } from "@/lib/validation/blocks";
import { contentColumns, id, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const pages = sqliteTable(
  "pages",
  {
    id: id(),
    kind: text({ enum: PAGE_KINDS }).notNull(),
    // Set for coded pages only; identifies which field schema validates `fields`.
    key: text({ enum: CODED_PAGE_KEYS }).unique(),
    title: text().notNull(),
    ...contentColumns,
    parentId: integer().references((): AnySQLiteColumn => pages.id, { onDelete: "set null" }),
    // Generic pages: hero + ordered blocks. Coded pages: named fields (src/config/page-fields.ts).
    heroHeading: text(),
    heroSubheading: text(),
    heroImageId: integer().references(() => media.id, { onDelete: "set null" }),
    sections: text({ mode: "json" }).$type<Sections>().notNull().default([]),
    fields: text({ mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
    authorId: integer().references(() => users.id, { onDelete: "set null" }),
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
