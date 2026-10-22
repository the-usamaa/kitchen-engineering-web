import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { id, timestamps } from "./columns";
import { users } from "./users";

export type MediaVariant = { format: "webp" | "avif"; width: number; storageKey: string };

export const media = sqliteTable(
  "media",
  {
    id: id(),
    // Object key in R2 (random name); the public URL is built from the configured base URL.
    storageKey: text().notNull().unique(),
    originalFilename: text().notNull(),
    mime: text().notNull(),
    size: integer().notNull(),
    width: integer(),
    height: integer(),
    altText: text(),
    caption: text(),
    variants: text({ mode: "json" }).$type<MediaVariant[]>().notNull().default([]),
    createdBy: integer().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [index("media_mime_idx").on(t.mime), index("media_created_by_idx").on(t.createdBy)],
);
