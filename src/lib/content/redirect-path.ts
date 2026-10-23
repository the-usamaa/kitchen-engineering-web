import { REDIRECT_STATUS_CODES, type RedirectStatusCode } from "@/config/constants";

/** Hosts whose full URLs may be pasted as a redirect target (old and new site). */
export const SITE_HOSTS = [
  "kitchenengineering.com.pk",
  "www.kitchenengineering.com.pk",
  // Same default as src/config/env.ts; read directly so this file stays client-safe.
  hostOf(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
].filter(Boolean) as string[];

/** Paths owned by the app itself; redirecting them would break the site or the dashboard. */
const PROTECTED_PREFIXES = ["/admin", "/api", "/_next", "/media-local"];

export const MAX_REDIRECT_PATH_LENGTH = 500;
export const MAX_IMPORT_ROWS = 2000;

function hostOf(url: string | undefined): string | null {
  try {
    return url ? new URL(url).host : null;
  } catch {
    return null;
  }
}

export type PathResult = { ok: true; path: string } | { ok: false; error: string };

/**
 * Normalises a redirect path the way the public redirect middleware looks it up:
 * site-relative, no query or fragment, no trailing slash (except "/"). A full URL is
 * reduced to its path; for targets it must be on this site (no open redirects, docs/04).
 */
export function normalizeRedirectPath(input: string, kind: "from" | "to"): PathResult {
  let value = input.trim();
  if (!value) return { ok: false, error: "Enter a path" };

  if (/^https?:\/\//i.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      return { ok: false, error: "This URL isn't valid" };
    }
    if (kind === "to" && !SITE_HOSTS.includes(url.host)) {
      return { ok: false, error: "Redirects can only point to pages on this site" };
    }
    if (url.search || url.hash) return { ok: false, error: "Remove the ?query or #fragment" };
    value = url.pathname;
  }

  if (!value.startsWith("/")) return { ok: false, error: "Start with / (e.g. /old-page)" };
  if (value.startsWith("//")) return { ok: false, error: "Start with a single /" };
  if (/[?#]/.test(value)) return { ok: false, error: "Remove the ?query or #fragment" };
  if (/[\s\u0000-\u001f\u007f\\]/.test(value)) {
    return { ok: false, error: "Paths can't contain spaces or backslashes" };
  }
  if (value.includes("//")) return { ok: false, error: "Remove the double slash" };
  if (value.length > 1) value = value.replace(/\/+$/, "");
  if (value.length > MAX_REDIRECT_PATH_LENGTH) return { ok: false, error: "This path is too long" };

  if (kind === "from") {
    if (value === "/") return { ok: false, error: "The home page can't be redirected" };
    const lower = value.toLowerCase();
    if (PROTECTED_PREFIXES.some((p) => lower === p || lower.startsWith(`${p}/`))) {
      return { ok: false, error: "This path belongs to the site itself and can't be redirected" };
    }
  }
  return { ok: true, path: value };
}

export type ImportRow = { line: number; from: string; to: string; statusCode: RedirectStatusCode };
export type ImportError = { line: number; message: string };

/**
 * Parses pasted redirect rows: `from,to[,status]` per line (comma or tab separated,
 * surrounding quotes allowed). A header row and blank or # comment lines are skipped.
 * Every problem is reported by line number so a spreadsheet can be fixed and re-pasted.
 */
export function parseRedirectImport(text: string): { rows: ImportRow[]; errors: ImportError[] } {
  const rows: ImportRow[] = [];
  const errors: ImportError[] = [];
  const seen = new Map<string, number>();

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const trimmed = raw.replace(/^﻿/, "").trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const cells = trimmed.split(trimmed.includes("\t") ? "\t" : ",").map(unquote);
    if (rows.length === 0 && errors.length === 0 && /^(from|old|source)/i.test(cells[0])) return;
    if (cells.length < 2 || cells.length > 3) {
      errors.push({ line, message: "Expected: old path, new path[, 301 or 302]" });
      return;
    }

    const from = normalizeRedirectPath(cells[0], "from");
    const to = normalizeRedirectPath(cells[1], "to");
    const status = cells[2] ? Number(cells[2]) : 301;
    if (!from.ok) return void errors.push({ line, message: `Old path: ${from.error}` });
    if (!to.ok) return void errors.push({ line, message: `New path: ${to.error}` });
    if (!(REDIRECT_STATUS_CODES as readonly number[]).includes(status)) {
      return void errors.push({ line, message: "Status must be 301 or 302" });
    }
    if (from.path === to.path) {
      return void errors.push({ line, message: "Old and new path are the same" });
    }
    const earlier = seen.get(from.path);
    if (earlier) {
      return void errors.push({ line, message: `${from.path} is already on line ${earlier}` });
    }
    seen.set(from.path, line);
    rows.push({ line, from: from.path, to: to.path, statusCode: status as RedirectStatusCode });
  });

  if (rows.length + errors.length > MAX_IMPORT_ROWS) {
    return {
      rows: [],
      errors: [{ line: 0, message: `Import at most ${MAX_IMPORT_ROWS} rows at a time` }],
    };
  }
  return { rows, errors };
}

function unquote(cell: string): string {
  const value = cell.trim();
  return value.length >= 2 && value.startsWith('"') && value.endsWith('"')
    ? value.slice(1, -1).replace(/""/g, '"').trim()
    : value;
}

/** Paths the proxy never looks up: the app's own routes and files. */
const SKIP_LOOKUP = /^\/(?:_next|api|admin|media-local)(?:\/|$)/i;

/**
 * Spellings of a request path to look up in the redirects table, normalised the way
 * normalizeRedirectPath stores them (no trailing slash). A path pasted as a full URL is
 * stored percent-encoded, a typed one as text, so both forms are tried. Empty when the
 * path belongs to the app.
 */
export function redirectLookupPaths(pathname: string): string[] {
  if (pathname === "/" || SKIP_LOOKUP.test(pathname)) return [];
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  if (trimmed.length > MAX_REDIRECT_PATH_LENGTH * 3) return [];
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    // Malformed escapes: only the raw form can match.
  }
  return decoded === trimmed ? [trimmed] : [trimmed, decoded];
}
