import { and, count, desc, eq, isNull, like, or, type SQL } from "drizzle-orm";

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
  const conditions: SQL[] = [isNull(users.deletedAt)];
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
  return and(...conditions);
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

const present = (id: number) => and(eq(users.id, id), isNull(users.deletedAt));

export async function getUserForAdmin(id: number) {
  const [row] = await db.select(listColumns).from(users).where(present(id)).limit(1);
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

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Refuses to leave the dashboard without an active admin. Locks every active admin row,
 * in id order, so two admins demoting or deleting each other can't both pass.
 */
async function assertAnotherAdmin(tx: Tx, id: number) {
  const admins = await tx
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.role, "admin"), eq(users.active, true)))
    .orderBy(users.id)
    .for("update");
  if (!admins.some((a) => a.id !== id)) throw new LastAdminError();
}

/** Signs the user out everywhere and voids their set-password links. */
async function revokeAccess(tx: Tx, id: number) {
  await tx.delete(sessions).where(eq(sessions.userId, id));
  await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, id));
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
    if (next.role !== "admin" || !next.active) await assertAnotherAdmin(tx, id);
    await tx.update(users).set(next).where(present(id));
    if (!next.active) await revokeAccess(tx, id);
  });
}

/**
 * Removes a user from the dashboard but keeps the row, so past actions still name them.
 * The email moves to a placeholder so the address can be invited again. Returns what was
 * removed, or undefined if there was no such user.
 */
export async function deleteUser(id: number, passwordHash: string) {
  return db.transaction(async (tx) => {
    // Admin rows are locked before the target, the same order as updateUser.
    await assertAnotherAdmin(tx, id);
    const [user] = await tx
      .select({ email: users.email, name: users.name, role: users.role })
      .from(users)
      .where(present(id))
      .for("update");
    if (!user) return undefined;
    await tx
      .update(users)
      .set({
        email: `deleted-${id}@deleted.invalid`,
        passwordHash,
        active: false,
        deletedAt: new Date(),
      })
      .where(eq(users.id, id));
    await revokeAccess(tx, id);
    return user;
  });
}
