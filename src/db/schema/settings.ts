import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { id, timestamps } from "./columns";
import { users } from "./users";

/** One row per settings key; `value` is validated by settingsSchemas[key] on write. */
export const settings = sqliteTable("settings", {
  id: id(),
  key: text().notNull().unique(),
  value: text({ mode: "json" }).$type<unknown>().notNull(),
  updatedBy: integer().references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});
