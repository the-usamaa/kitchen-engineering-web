import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import { GONE_STATUS_CODE } from "@/config/constants";
import { resolvePublicPath } from "@/db/queries/public/resolve";
import { getMaintenanceState } from "@/db/queries/public/maintenance";
import { findRedirect, recordRedirectHit } from "@/db/queries/redirects";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookie";
import { redirectLookupPaths } from "@/lib/content/redirect-path";

const ADMIN_PREFIXES = ["/admin", "/api/admin"];
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  if (ADMIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return adminGate(request);
  }
  return routePublic(request, event);
}

/**
 * Optimistic gate only: checks that a session cookie exists. It cannot tell whether
 * the session is valid — every admin page, Server Action and Route Handler re-checks
 * the session and role against the database (docs/04).
 */
function adminGate(request: NextRequest) {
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

/** The maintenance / coming-soon page (src/app/maintenance). */
const MAINTENANCE_ROUTE = "/maintenance";

/** Where URLs without live content are rewritten (src/app/page-not-found): a real 404. */
const NOT_FOUND_ROUTE = "/page-not-found";

/**
 * Public routing before the page renders (docs/03). Pages stream with Cache Components,
 * so their status is sent before they could call notFound(); statuses are decided here:
 * - the redirects table: one indexed lookup, so a dashboard edit applies on the next
 *   request; kept flat on write, so there are no chains to follow; deleted content → 410;
 * - otherwise a content URL with nothing live behind it → 404, and a product under a
 *   category other than its main one → 308 to its one URL.
 */
async function routePublic(request: NextRequest, event: NextFetchEvent) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  if (pathname === MAINTENANCE_ROUTE) return NextResponse.next();

  // Maintenance mode: anyone without a session cookie gets the maintenance page with a 503
  // ("come back later"). A cookie only lets the request through to the layout, which checks the
  // session against the database and shows the same page if it is not a real admin session.
  const maintenance = await getMaintenanceState();
  if (maintenance.enabled && !request.cookies.get(SESSION_COOKIE)) {
    return NextResponse.rewrite(new URL(MAINTENANCE_ROUTE, request.url), {
      status: 503,
      headers: {
        "Retry-After": "3600",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  const paths = redirectLookupPaths(pathname);
  if (paths.length === 0) return NextResponse.next();

  try {
    // One after the other, not in parallel: one pooled connection per request, which
    // matters under Hostinger's per-hour connection limit (docs/06).
    const match = await findRedirect(paths);
    if (match) {
      event.waitUntil(
        recordRedirectHit(match.id).catch((error) => console.error("Redirect hit failed", error)),
      );
      if (match.statusCode === GONE_STATUS_CODE || match.toPath === null) return gone(request);
      // Campaign parameters on old links (UTM tags, etc.) carry over to the new page.
      return NextResponse.redirect(
        new URL(`${match.toPath}${search}`, request.url),
        match.statusCode,
      );
    }

    // Paths that look like files (old-site .html/.php links) are never content: a
    // redirect or a 404. The app's own files are excluded by the matcher.
    const resolution = /\.[a-z0-9]+$/i.test(pathname)
      ? ({ kind: "missing" } as const)
      : await resolvePublicPath(paths[paths.length - 1].split("/").filter(Boolean));
    if (resolution.kind === "redirect") {
      return NextResponse.redirect(new URL(`${resolution.to}${search}`, request.url), 308);
    }
    if (resolution.kind === "missing") {
      return NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url));
    }
  } catch (error) {
    // Never take the site down over routing checks: let the page render as usual.
    console.error("Public routing lookup failed", error);
  }
  return NextResponse.next();
}

/** Minimal 410 page; the designed one comes with the Phase 6 templates. */
function gone(request: NextRequest) {
  const body =
    request.method === "HEAD"
      ? null
      : `<!doctype html><html lang="en-PK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page removed</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1rem;line-height:1.5"><h1>This page has been removed</h1><p>The page you were looking for no longer exists.</p><p><a href="/">Go to the home page</a> or <a href="/products">browse our catalogue</a>.</p></body></html>`;
  return new NextResponse(body, {
    status: GONE_STATUS_CODE,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    // Every other page request (old-site URLs may have any shape), but not the app's
    // own assets and generated files.
    "/((?!_next/|_w/|api/|media/|home/|brand/|site/|motion/|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$).*)",
  ],
};
