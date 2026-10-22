import { and, count, desc, eq, isNull, like, ne, or, type SQL } from "drizzle-orm";

import type { UserRole } from "@/config/constants";
import { db } from "@/db/client";
import { passwordResetTokens, sessions, users } from "@/db/schema";
import { normalizeEmail } from "./auth";

export const USERS_PAGE_SIZE = 25;

export type UserFilters = {
  q?: string;
  role?: UserRole;
  status?: "active" | "inactive" | "invited";
};

const listColumns = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  active: users.active,
  lastLoginAt: users.lastLoginAt,
  createdAt: users.createdAt,
};

function userWhere(filters: UserFilters) {
  const conditions: SQL[] = [];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(or(like(users.name, term), like(users.email, term))!);
  }
  if (filters.role) conditions.push(eq(users.role, filters.role));
  if (filters.status === "active") conditions.push(eq(users.active, true));
  if (filters.status === "inactive") conditions.push(eq(users.active, false));
  if (filters.status === "invited") {
    conditions.push(and(eq(users.active, true), isNull(users.lastLoginAt))!);
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listUsers(filters: UserFilters & { page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where = userWhere(filters);
  const [items, [{ total }]] = await Promise.all([
    db
      .select(listColumns)
      .from(users)
      .where(where)
      .orderBy(desc(users.active), users.name, users.id)
      .limit(USERS_PAGE_SIZE)
      .offset((page - 1) * USERS_PAGE_SIZE),
    db.select({ total: count() }).from(users).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)) };
}

export async function getUserForAdmin(id: number) {
  const [row] = await db.select(listColumns).from(users).where(eq(users.id, id)).limit(1);
  return row;
}

export async function isEmailTaken(email: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1);
  return Boolean(row);
}

/** Thrown when a change would leave the dashboard without an active admin. */
export class LastAdminError extends Error {
  constructor() {
    super("At least one active admin is needed. Make someone else an admin first.");
  }
}

/**
 * Saves name, role and active. In one transaction, refuses to demote or deactivate the
 * last active admin, and signs a deactivated user out everywhere (sessions and reset
 * links deleted; the session check also rejects inactive users).
 */
export async function updateUser(
  id: number,
  next: { name: string; role: UserRole; active: boolean },
) {
  await db.transaction(async (tx) => {
    const stillAdmin = next.role === "admin" && next.active;
    if (!stillAdmin) {
      const [{ others }] = await tx
        .select({ others: count() })
        .from(users)
        .where(and(eq(users.role, "admin"), eq(users.active, true), ne(users.id, id)))
        // Locks the other admins' rows so two admins demoting each other can't both pass.
        .for("update");
      if (others === 0) throw new LastAdminError();
    }
    await tx.update(users).set(next).where(eq(users.id, id));
    if (!next.active) {
      await tx.delete(sessions).where(eq(sessions.userId, id));
      await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, id));
    }
  });
}
