import {
  boolean,
  index,
  int,
  mediumtext,
  mysqlTable,
  text,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

import { contentColumns, jsonList, timestamps, id } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const blogPosts = mysqlTable(
  "blog_posts",
  {
    id: id(),
    title: text().notNull(),
    ...contentColumns,
    excerpt: text(),
    // Rich text: up to 50k characters, which can exceed TEXT's 64 KB in utf8mb4.
    body: mediumtext(),
    category: text(),
    tags: jsonList<string>(),
    featuredImageId: int().references(() => media.id, { onDelete: "set null" }),
    authorName: text(),
    relatedPostIds: jsonList<number>(),
    featured: boolean().notNull().default(false),
    authorId: int().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("blog_posts_slug_idx").on(t.slug),
    index("blog_posts_status_published_idx").on(t.status, t.publishedAt),
    index("blog_posts_deleted_at_idx").on(t.deletedAt),
  ],
);
