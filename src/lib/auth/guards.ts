import "server-only";

import type { UserRole } from "@/config/constants";
import type { SessionUser } from "@/db/queries/auth";
import { failure, type ActionFailure } from "@/lib/utils/action-result";
import { getCurrentSession, hasRole } from "./session";

/**
 * For Server Actions: returns the user, or an ActionFailure to return to the client.
 * Every action calls this itself — page-level checks do not protect actions (docs/04).
 */
export async function authorizeAction(
  roles?: readonly UserRole[],
): Promise<{ user: SessionUser } | { denied: ActionFailure }> {
  const session = await getCurrentSession();
  if (!session) return { denied: failure("Your session has expired. Please sign in again.") };
  if (roles && !hasRole(session.user, roles)) {
    return { denied: failure("You don't have permission to do that.") };
  }
  return { user: session.user };
}

/**
 * For admin Route Handlers: a JSON 401/403 Response, or the user. Unsafe methods must
 * also come from our own origin (CSRF, docs/04) — Server Actions get this from Next.js.
 */
export async function authorizeApiRequest(
  request: Request,
  roles?: readonly UserRole[],
): Promise<{ user: SessionUser } | { response: Response }> {
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && !isSameOrigin(request)) {
    return { response: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }
  const session = await getCurrentSession();
  if (!session) return { response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  if (roles && !hasRole(session.user, roles)) {
    return { response: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user: session.user };
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
