import { sql } from "drizzle-orm";
import { customType, datetime, int, varchar } from "drizzle-orm/mysql-core";

import { CONTENT_STATUSES } from "@/config/constants";

export const id = () => int().autoincrement().primaryKey();

/** UTC instant with millisecond precision; the connection runs in UTC (src/db/client.ts). */
export const dateTime = () => datetime({ mode: "date", fsp: 3 });

export const timestamps = {
  createdAt: dateTime()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`),
  updatedAt: dateTime()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`)
    .$onUpdate(() => new Date()),
};

/**
 * JSON column that works on MariaDB as well as MySQL. MariaDB's JSON is an alias for
 * LONGTEXT, so mysql2 hands back a string; drizzle's own json() would return it unparsed.
 */
export const json = <T>() =>
  customType<{ data: T; driverData: string | T }>({
    dataType: () => "json",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => (typeof value === "string" ? (JSON.parse(value) as T) : value),
  })();

/** Short machine values (statuses, kinds). varchar, not ENUM, so adding a value needs no migration. */
export const enumColumn = <const T extends readonly [string, ...string[]]>(values: T) =>
  varchar({ length: 32, enum: values });

/** SHA-256 hex digests (session ids, token and IP hashes): fixed width, compared byte for byte. */
export const hashColumn = customType<{ data: string }>({
  dataType: () => "char(64) CHARACTER SET ascii COLLATE ascii_bin",
});

/**
 * Shared content columns (docs/01). `authorId` references users; the FK is declared
 * per table so each schema file owns its relation.
 */
export const contentColumns = {
  slug: varchar({ length: 200 }).notNull(),
  status: enumColumn(CONTENT_STATUSES).notNull().default("draft"),
  publishedAt: dateTime(),
  scheduledFor: dateTime(),
  deletedAt: dateTime(),
};

/** Ordered id lists and other JSON arrays; defaults to an empty array. */
export const jsonList = <T>() =>
  json<T[]>()
    .notNull()
    .default(sql`(json_array())`);
