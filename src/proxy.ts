import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookie";

/**
 * Optimistic gate only: checks that a session cookie exists. It cannot tell whether
 * the session is valid — every admin page, Server Action and Route Handler re-checks
 * the session and role against the database (docs/04).
 */

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const isApi = pathname.startsWith("/api/admin");
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  let response: NextResponse;
  if (!token && isApi) {
    response = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  } else if (!token && !isPublic) {
    const login = new URL("/admin/login", request.url);
    if (pathname !== "/admin") login.searchParams.set("next", `${pathname}${search}`);
    response = NextResponse.redirect(login);
  } else {
    response = NextResponse.next();
    // Sliding cookie lifetime; the authoritative expiry is the DB row. GET only, so it
    // never races a Server Action (POST) that rotates or clears the cookie.
    if (token && request.method === "GET") {
      response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    }
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
