import { index, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

import { AUDIT_ACTIONS } from "@/config/constants";
import { enumColumn, id, json, timestamps } from "./columns";
import { users } from "./users";

export const auditLog = mysqlTable(
  "audit_log",
  {
    id: id(),
    userId: int().references(() => users.id, { onDelete: "set null" }),
    action: enumColumn(AUDIT_ACTIONS).notNull(),
    entity: varchar({ length: 64 }).notNull(),
    entityId: varchar({ length: 64 }),
    diff: json<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [
    index("audit_log_entity_idx").on(t.entity, t.entityId),
    index("audit_log_user_id_idx").on(t.userId),
    index("audit_log_created_at_idx").on(t.createdAt),
  ],
);
