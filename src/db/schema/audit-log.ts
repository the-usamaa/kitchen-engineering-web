import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { AUDIT_ACTIONS } from "@/config/constants";
import { id, timestamps } from "./columns";
import { users } from "./users";

export const auditLog = sqliteTable(
  "audit_log",
  {
    id: id(),
    userId: integer().references(() => users.id, { onDelete: "set null" }),
    action: text({ enum: AUDIT_ACTIONS }).notNull(),
    entity: text().notNull(),
    entityId: text(),
    diff: text({ mode: "json" }).$type<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [
    index("audit_log_entity_idx").on(t.entity, t.entityId),
    index("audit_log_user_id_idx").on(t.userId),
    index("audit_log_created_at_idx").on(t.createdAt),
  ],
);
