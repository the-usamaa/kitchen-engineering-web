import { index, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

import { id, jsonList, timestamps } from "./columns";
import { users } from "./users";

export type MediaVariant = { format: "webp" | "avif"; width: number; storageKey: string };

export const media = mysqlTable(
  "media",
  {
    id: id(),
    // Random file key under the media folder; the public URL (/media/<key>) is built from it.
    storageKey: varchar({ length: 255 }).notNull().unique(),
    originalFilename: text().notNull(),
    mime: varchar({ length: 100 }).notNull(),
    size: int().notNull(),
    width: int(),
    height: int(),
    altText: text(),
    caption: text(),
    variants: jsonList<MediaVariant>(),
    createdBy: int().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [index("media_mime_idx").on(t.mime), index("media_created_by_idx").on(t.createdBy)],
);
