import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { USER_ROLES } from "@/config/constants";
import { id, timestamps } from "./columns";

export const users = sqliteTable("users", {
  id: id(),
  email: text().notNull().unique(),
  name: text().notNull(),
  passwordHash: text().notNull(),
  role: text({ enum: USER_ROLES }).notNull().default("editor"),
  active: integer({ mode: "boolean" }).notNull().default(true),
  lastLoginAt: integer({ mode: "timestamp" }),
  // Lockout/backoff state for repeated failed logins (docs/04).
  failedLoginCount: integer().notNull().default(0),
  lockedUntil: integer({ mode: "timestamp" }),
  // Sessions created before this are invalid (password change kills other sessions).
  passwordChangedAt: integer({ mode: "timestamp" }),
  ...timestamps,
});

export const sessions = sqliteTable(
  "sessions",
  {
    // SHA-256 of the cookie token; the raw token never touches the DB.
    id: text().primaryKey(),
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    ipHash: text(),
    userAgent: text(),
    ...timestamps,
  },
  (t) => [
    index("sessions_user_id_idx").on(t.userId),
    index("sessions_expires_at_idx").on(t.expiresAt),
  ],
);

export const passwordResetTokens = sqliteTable(
  "password_reset_tokens",
  {
    id: id(),
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text().notNull().unique(),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    usedAt: integer({ mode: "timestamp" }),
    ...timestamps,
  },
  (t) => [index("password_reset_tokens_user_id_idx").on(t.userId)],
);

/** Fixed-window counters for login and public form rate limits, keyed e.g. `login:<ipHash>`. */
export const rateLimits = sqliteTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull().default(0),
  resetAt: integer({ mode: "timestamp" }).notNull(),
  ...timestamps,
});
