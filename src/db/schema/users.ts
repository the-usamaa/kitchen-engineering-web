import { boolean, index, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

import { USER_ROLES } from "@/config/constants";
import { dateTime, enumColumn, hashColumn, id, timestamps } from "./columns";

export const users = mysqlTable("users", {
  id: id(),
  email: varchar({ length: 254 }).notNull().unique(),
  name: text().notNull(),
  passwordHash: text().notNull(),
  role: enumColumn(USER_ROLES).notNull().default("editor"),
  active: boolean().notNull().default(true),
  lastLoginAt: dateTime(),
  // Lockout/backoff state for repeated failed logins (docs/04).
  failedLoginCount: int().notNull().default(0),
  lockedUntil: dateTime(),
  // Sessions created before this are invalid (password change kills other sessions).
  passwordChangedAt: dateTime(),
  // Removed from the dashboard. The row stays so past actions keep their name.
  deletedAt: dateTime(),
  ...timestamps,
});

export const sessions = mysqlTable(
  "sessions",
  {
    // SHA-256 of the cookie token; the raw token never touches the DB.
    id: hashColumn().primaryKey(),
    userId: int()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: dateTime().notNull(),
    ipHash: hashColumn(),
    userAgent: text(),
    ...timestamps,
  },
  (t) => [
    index("sessions_user_id_idx").on(t.userId),
    index("sessions_expires_at_idx").on(t.expiresAt),
  ],
);

export const passwordResetTokens = mysqlTable(
  "password_reset_tokens",
  {
    id: id(),
    userId: int()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: hashColumn().notNull().unique(),
    expiresAt: dateTime().notNull(),
    usedAt: dateTime(),
    ...timestamps,
  },
  (t) => [index("password_reset_tokens_user_id_idx").on(t.userId)],
);

/** Fixed-window counters for login and public form rate limits, keyed e.g. `login:<ipHash>`. */
export const rateLimits = mysqlTable("rate_limits", {
  key: varchar({ length: 255 }).primaryKey(),
  // Keep `count` before `resetAt`: the upsert in consumeRateLimit depends on SET order.
  count: int().notNull().default(0),
  resetAt: dateTime().notNull(),
  ...timestamps,
});
