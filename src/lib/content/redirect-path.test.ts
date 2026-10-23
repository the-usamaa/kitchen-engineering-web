import { describe, expect, it } from "vitest";

import { normalizeRedirectPath, parseRedirectImport, redirectLookupPaths } from "./redirect-path";

describe("normalizeRedirectPath", () => {
  it.each([
    ["/old-page/", "/old-page"],
    ["  /product/deck-oven  ", "/product/deck-oven"],
    ["https://kitchenengineering.com.pk/product/deck-oven/", "/product/deck-oven"],
    ["https://www.kitchenengineering.com.pk/shop", "/shop"],
    ["/%D8%A7%D9%88%D9%88%D9%86", "/%D8%A7%D9%88%D9%88%D9%86"],
  ])("from %j → %j", (input, expected) =>
    expect(normalizeRedirectPath(input, "from")).toEqual({ ok: true, path: expected }),
  );

  it("takes the path of any host for the old URL, since every request reaches this site", () => {
    expect(normalizeRedirectPath("https://example.com/x", "from")).toEqual({
      ok: true,
      path: "/x",
    });
  });

  it.each([
    "",
    "old-page",
    "//evil.com/x",
    "/a?b=1",
    "/a#top",
    "/a b",
    "/a//b",
    "/a\\b",
    "/",
    "/admin",
    "/admin/users",
    "/API/health",
    "/_next/static/x.js",
    "ftp://kitchenengineering.com.pk/x",
    `/${"a".repeat(501)}`,
  ])("rejects old path %j", (input) => expect(normalizeRedirectPath(input, "from").ok).toBe(false));

  it("allows the home page and site URLs as targets, never other sites", () => {
    expect(normalizeRedirectPath("/", "to")).toEqual({ ok: true, path: "/" });
    expect(normalizeRedirectPath("http://localhost:3000/products", "to")).toEqual({
      ok: true,
      path: "/products",
    });
    expect(normalizeRedirectPath("https://evil.com/products", "to").ok).toBe(false);
    expect(normalizeRedirectPath("//evil.com", "to").ok).toBe(false);
    expect(normalizeRedirectPath("javascript:alert(1)", "to").ok).toBe(false);
  });
});

describe("parseRedirectImport", () => {
  it("parses commas, tabs, quotes and status; skips header, blanks and comments", () => {
    const text = [
      "﻿from,to,status",
      "/old-a/,/products,301",
      "",
      "# comment",
      '"https://kitchenengineering.com.pk/old-b/"\t"/about"\t302',
      "/old-c,/contact",
    ].join("\r\n");
    expect(parseRedirectImport(text)).toEqual({
      rows: [
        { line: 2, from: "/old-a", to: "/products", statusCode: 301 },
        { line: 5, from: "/old-b", to: "/about", statusCode: 302 },
        { line: 6, from: "/old-c", to: "/contact", statusCode: 301 },
      ],
      errors: [],
    });
  });

  it("reports each bad row by line number", () => {
    const { rows, errors } = parseRedirectImport(
      ["/a,/b", "/only-one", "/c,https://evil.com/x", "/d,/e,307", "/f,/f", "/a/,/z"].join("\n"),
    );
    expect(rows.map((r) => r.from)).toEqual(["/a"]);
    expect(errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6]);
    expect(errors[4].message).toContain("line 1");
  });

  it("refuses very large imports", () => {
    const text = Array.from({ length: 2001 }, (_, i) => `/old-${i},/new`).join("\n");
    expect(parseRedirectImport(text).errors[0].message).toMatch(/at most/);
  });
});

describe("redirectLookupPaths", () => {
  it("strips the trailing slash and tries the encoded and decoded spellings", () => {
    expect(redirectLookupPaths("/old-page/")).toEqual(["/old-page"]);
    expect(redirectLookupPaths("/caf%C3%A9")).toEqual(["/caf%C3%A9", "/café"]);
    expect(redirectLookupPaths("/bad%E0%A4%A")).toEqual(["/bad%E0%A4%A"]);
  });

  it("skips the home page and the app's own paths", () => {
    for (const path of [
      "/",
      "/admin",
      "/admin/pages",
      "/api/leads/click",
      "/_next/x",
      "/media-local/a",
    ]) {
      expect(redirectLookupPaths(path), path).toEqual([]);
    }
    expect(redirectLookupPaths("/administrators")).toEqual(["/administrators"]);
  });
});
