import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { REDIRECT_STATUS_CODES } from "@/config/constants";
import { id, timestamps } from "./columns";

export const redirects = sqliteTable("redirects", {
  id: id(),
  fromPath: text().notNull().unique(),
  toPath: text().notNull(),
  statusCode: integer().$type<(typeof REDIRECT_STATUS_CODES)[number]>().notNull().default(301),
  hits: integer().notNull().default(0),
  lastHitAt: integer({ mode: "timestamp" }),
  // True when created by a slug change rather than by hand.
  automatic: integer({ mode: "boolean" }).notNull().default(false),
  ...timestamps,
});
