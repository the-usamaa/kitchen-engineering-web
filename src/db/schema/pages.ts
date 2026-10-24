import { index, int, mysqlTable, text, uniqueIndex } from "drizzle-orm/mysql-core";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { contentColumns, enumColumn, id, timestamps } from "./columns";
import { seoColumns } from "./seo";
import { users } from "./users";

/**
 * One row per static page. The page itself (layout and copy) is coded; the dashboard
 * edits only its URL slug, publish status and SEO. `key` picks the page component.
 */
export const pages = mysqlTable(
  "pages",
  {
    id: id(),
    key: enumColumn(CODED_PAGE_KEYS).notNull().unique(),
    title: text().notNull(),
    ...contentColumns,
    authorId: int().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("pages_slug_idx").on(t.slug),
    index("pages_status_published_idx").on(t.status, t.publishedAt),
    index("pages_deleted_at_idx").on(t.deletedAt),
  ],
);
