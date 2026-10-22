/** Auth timing and limit rules in one place, so tests and code agree. */

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** Extend the session once less than this much of it remains (sliding expiry). */
export const SESSION_REFRESH_THRESHOLD_MS = SESSION_TTL_MS / 2;

export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
/** Invite links ("set your password") give new users a few days to respond. */
export const INVITE_TOKEN_TTL_MS = 72 * 60 * 60 * 1000;

export const LOCKOUT_FREE_ATTEMPTS = 5;
const LOCKOUT_BASE_MS = 60 * 1000;
const LOCKOUT_MAX_MS = 60 * 60 * 1000;

/**
 * Progressive backoff: the first few failures are free, then each further failure
 * doubles the lock (1 min, 2 min, 4 min… capped at 1 hour).
 */
export function lockoutDurationMs(failedAttempts: number): number {
  if (failedAttempts < LOCKOUT_FREE_ATTEMPTS) return 0;
  const exponent = failedAttempts - LOCKOUT_FREE_ATTEMPTS;
  return Math.min(LOCKOUT_BASE_MS * 2 ** exponent, LOCKOUT_MAX_MS);
}

export function shouldRefreshSession(expiresAt: Date, now: Date): boolean {
  return expiresAt.getTime() - now.getTime() < SESSION_REFRESH_THRESHOLD_MS;
}

export const RATE_LIMITS = {
  loginPerIp: { limit: 20, windowMs: 15 * 60 * 1000 },
  loginPerEmail: { limit: 10, windowMs: 15 * 60 * 1000 },
  resetPerIp: { limit: 5, windowMs: 60 * 60 * 1000 },
  resetPerEmail: { limit: 3, windowMs: 60 * 60 * 1000 },
} as const;

/** Only same-site admin paths are allowed as post-login destinations (no open redirects). */
export function safeAdminRedirect(next: unknown): string {
  if (typeof next !== "string") return "/admin";
  if (!next.startsWith("/admin") || next.startsWith("//") || next.includes("\\")) return "/admin";
  if (/^\/admin\/(login|forgot-password|reset-password)/.test(next)) return "/admin";
  return next;
}

/**
 * Admins can't lock themselves out: no deactivating or demoting your own account.
 * (The "last active admin" rule is checked in the database write, see updateUser.)
 */
export function selfChangeProblem(
  actorId: number,
  targetId: number,
  next: { role: string; active: boolean },
): { field: "role" | "active"; message: string } | null {
  if (actorId !== targetId) return null;
  if (!next.active) return { field: "active", message: "You can't deactivate your own account" };
  if (next.role !== "admin") {
    return { field: "role", message: "You can't remove your own admin role" };
  }
  return null;
}
