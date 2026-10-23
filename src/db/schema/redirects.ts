import { boolean, customType, int, mysqlTable } from "drizzle-orm/mysql-core";

import type { RedirectRowStatus } from "@/config/constants";
import { dateTime, id, timestamps } from "./columns";

/** Paths keep their case (DECISIONS: redirects manager), so they compare byte for byte. */
const path = customType<{ data: string }>({
  dataType: () => "varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin",
});

export const redirects = mysqlTable("redirects", {
  id: id(),
  fromPath: path().notNull().unique(),
  // Null only for 410 rows: the content at fromPath was deleted and there is nowhere to send people.
  toPath: path(),
  statusCode: int().$type<RedirectRowStatus>().notNull().default(301),
  hits: int().notNull().default(0),
  lastHitAt: dateTime(),
  // True when created by a slug change rather than by hand.
  automatic: boolean().notNull().default(false),
  ...timestamps,
});
