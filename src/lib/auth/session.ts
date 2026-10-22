import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import type { UserRole } from "@/config/constants";
import {
  deleteSession,
  extendSession,
  findSessionWithUser,
  insertSession,
  type SessionUser,
} from "@/db/queries/auth";
import { SESSION_COOKIE, sessionCookieOptions } from "./cookie";
import { generateToken, hashToken } from "./crypto";
import { SESSION_TTL_MS, shouldRefreshSession } from "./policy";
import { getRequestMeta } from "./request";

export type CurrentSession = { sessionId: string; user: SessionUser };

/**
 * Starts a fresh session (new random token, so any pre-login token is never reused)
 * and sets the cookie. Call only from Server Actions or Route Handlers.
 */
export async function startSession(userId: number): Promise<void> {
  const token = generateToken();
  const { ipHash, userAgent } = await getRequestMeta();
  await insertSession({
    id: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    ipHash,
    userAgent,
  });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

/** Deletes the current session row and clears the cookie. */
export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(hashToken(token));
  store.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}

/**
 * Resolves the session cookie to a user, or null. Rejects expired sessions, inactive
 * users and sessions older than the last password change. Extends the DB expiry when
 * past the halfway mark; the proxy keeps the cookie's own Max-Age sliding.
 * Memoized per request with React cache, never cached across requests.
 */
export const getCurrentSession = cache(async (): Promise<CurrentSession | null> => {
  // Session checks compare against the clock and the DB, so they run per request only;
  // without this, partial prefetching pre-renders them with cookies and trips on new Date().
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const sessionId = hashToken(token);
  const row = await findSessionWithUser(sessionId);
  if (!row) return null;

  const { session, user } = row;
  const now = new Date();
  const revokedByPasswordChange =
    user.passwordChangedAt !== null && session.createdAt < user.passwordChangedAt;

  if (session.expiresAt <= now || !user.active || revokedByPasswordChange) {
    await deleteSession(sessionId);
    return null;
  }

  if (shouldRefreshSession(session.expiresAt, now)) {
    await extendSession(sessionId, new Date(now.getTime() + SESSION_TTL_MS));
  }

  return {
    sessionId,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
});

/** For admin pages: redirects to login when there is no valid session. */
export async function requireUser(): Promise<SessionUser> {
  const session = await getCurrentSession();
  if (!session) redirect("/admin/login");
  return session.user;
}

export function hasRole(user: SessionUser, roles: readonly UserRole[]): boolean {
  return roles.includes(user.role);
}
