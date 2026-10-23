import { and, eq, gt, isNull, lt, sql } from "drizzle-orm";

import type { UserRole } from "@/config/constants";
import { db } from "@/db/client";
import { passwordResetTokens, sessions, users } from "@/db/schema";

export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;

/** Fields safe to hand to UI code; never includes the password hash. */
export type SessionUser = Pick<User, "id" | "email" | "name" | "role">;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function findUserByEmail(email: string): Promise<User | undefined> {
  return db.query.users.findFirst({ where: eq(users.email, normalizeEmail(email)) });
}

export async function findUserById(id: number): Promise<User | undefined> {
  return db.query.users.findFirst({ where: eq(users.id, id) });
}

export async function createUser(input: {
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
}): Promise<SessionUser> {
  const email = normalizeEmail(input.email);
  const [{ id }] = await db
    .insert(users)
    .values({ ...input, email, passwordChangedAt: new Date() })
    .$returningId();
  return { id, email, name: input.name, role: input.role };
}

export async function recordFailedLogin(userId: number, lockedUntil: Date | null) {
  await db
    .update(users)
    .set({ failedLoginCount: sql`${users.failedLoginCount} + 1`, lockedUntil })
    .where(eq(users.id, userId));
}

export async function recordSuccessfulLogin(userId: number, rehashed: string | null) {
  await db
    .update(users)
    .set({
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      ...(rehashed ? { passwordHash: rehashed } : {}),
    })
    .where(eq(users.id, userId));
}

/** Sets a new password and revokes every session and outstanding reset link for the user. */
export async function replacePassword(userId: number, passwordHash: string) {
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash, passwordChangedAt: new Date(), failedLoginCount: 0, lockedUntil: null })
      .where(eq(users.id, userId));
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
  });
}

export async function insertSession(input: {
  id: string;
  userId: number;
  expiresAt: Date;
  ipHash: string | null;
  userAgent: string | null;
}) {
  // App clock, like passwordChangedAt: a session is revoked when it predates a password
  // change, so both must come from the same clock (the DB server's may differ).
  await db.insert(sessions).values({ ...input, createdAt: new Date() });
}

export async function findSessionWithUser(
  sessionId: string,
): Promise<{ session: Session; user: User } | undefined> {
  const [row] = await db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, sessionId))
    .limit(1);
  return row;
}

export async function extendSession(sessionId: string, expiresAt: Date) {
  await db.update(sessions).set({ expiresAt }).where(eq(sessions.id, sessionId));
}

export async function deleteSession(sessionId: string) {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function deleteExpiredSessions() {
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
}

export async function insertResetToken(userId: number, tokenHash: string, expiresAt: Date) {
  await db.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });
}

/**
 * Marks a reset token used and returns its user id, or undefined if the token is
 * unknown, expired or already used. The conditional update makes it single-use even
 * under concurrent submissions.
 */
export async function consumeResetToken(tokenHash: string): Promise<number | undefined> {
  return db.transaction(async (tx) => {
    const [result] = await tx
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      );
    if (result.affectedRows !== 1) return undefined;
    const [row] = await tx
      .select({ userId: passwordResetTokens.userId })
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash));
    return row?.userId;
  });
}

export async function isResetTokenUsable(tokenHash: string): Promise<boolean> {
  const row = await db.query.passwordResetTokens.findFirst({
    columns: { id: true },
    where: and(
      eq(passwordResetTokens.tokenHash, tokenHash),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, new Date()),
    ),
  });
  return Boolean(row);
}
