import { sql } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";

import { CONTENT_STATUSES } from "@/config/constants";

export const id = () => integer().primaryKey({ autoIncrement: true });

export const timestamps = {
  createdAt: integer({ mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer({ mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`)
    .$onUpdate(() => new Date()),
};

/**
 * Shared content columns (docs/01). `authorId` references users; the FK is declared
 * per table so each schema file owns its relation.
 */
export const contentColumns = {
  slug: text().notNull(),
  status: text({ enum: CONTENT_STATUSES }).notNull().default("draft"),
  publishedAt: integer({ mode: "timestamp" }),
  scheduledFor: integer({ mode: "timestamp" }),
  deletedAt: integer({ mode: "timestamp" }),
};
