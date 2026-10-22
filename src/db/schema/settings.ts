import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

import { id, json, timestamps } from "./columns";
import { users } from "./users";

/** One row per settings key; `value` is validated by settingsSchemas[key] on write. */
export const settings = mysqlTable("settings", {
  id: id(),
  key: varchar({ length: 64 }).notNull().unique(),
  value: json<unknown>().notNull(),
  updatedBy: int().references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});
