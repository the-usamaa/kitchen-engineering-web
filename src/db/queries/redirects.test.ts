import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTestDatabase } from "@/test/mysql";

let cleanup: () => Promise<void>;

let db: typeof import("@/db/client").db;
let redirects: typeof import("@/db/schema").redirects;
let q: typeof import("./redirects");
let addSlugRedirect: typeof import("./redirects").addSlugRedirect;

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  ({ redirects } = await import("@/db/schema"));
  q = await import("./redirects");
  ({ addSlugRedirect } = q);
});

afterAll(() => cleanup?.());

const all = async () =>
  (await db.select({ from: redirects.fromPath, to: redirects.toPath }).from(redirects)).sort(
    (a, b) => a.from.localeCompare(b.from),
  );

describe("addSlugRedirect", () => {
  it("adds a redirect, then flattens chains and removes loops", async () => {
    await addSlugRedirect(db, "/about", "/company");
    expect(await all()).toEqual([{ from: "/about", to: "/company" }]);

    // /company → /about-us: /about must now point straight at /about-us (no chain).
    await addSlugRedirect(db, "/company", "/about-us");
    expect(await all()).toEqual([
      { from: "/about", to: "/about-us" },
      { from: "/company", to: "/about-us" },
    ]);

    // Renaming back to /about makes /about live again: its redirect is dropped (no loop).
    await addSlugRedirect(db, "/about-us", "/about");
    expect(await all()).toEqual([
      { from: "/about-us", to: "/about" },
      { from: "/company", to: "/about" },
    ]);
  });

  it("ignores no-op changes", async () => {
    const before = await all();
    await addSlugRedirect(db, "/x", "/x");
    expect(await all()).toEqual(before);
  });
});

describe("hand-made redirects", () => {
  const reset = () => db.delete(redirects);

  it("follows a target that already redirects and repoints redirects into the old path", async () => {
    await reset();
    await addSlugRedirect(db, "/b", "/c");
    await addSlugRedirect(db, "/x", "/a");

    // /a → /b, but /b already goes to /c: store /a → /c; /x (→ /a) now goes straight to /c.
    const { to } = await q.createRedirect({ from: "/a", to: "/b", statusCode: 301 });
    expect(to).toBe("/c");
    expect(await all()).toEqual([
      { from: "/a", to: "/c" },
      { from: "/b", to: "/c" },
      { from: "/x", to: "/c" },
    ]);
  });

  it("refuses duplicates and loops without writing anything", async () => {
    await reset();
    const { id } = await q.createRedirect({ from: "/a", to: "/b", statusCode: 301 });
    await expect(q.createRedirect({ from: "/a", to: "/z", statusCode: 301 })).rejects.toMatchObject(
      { field: "fromPath" },
    );
    await expect(q.createRedirect({ from: "/b", to: "/a", statusCode: 301 })).rejects.toMatchObject(
      { field: "toPath" },
    );
    expect(await all()).toEqual([{ from: "/a", to: "/b" }]);

    // Editing a row may keep its own path; it isn't a duplicate of itself.
    await q.updateRedirect(id, { from: "/a", to: "/d", statusCode: 302 });
    const row = await q.getRedirect(id);
    expect(row).toMatchObject({ toPath: "/d", statusCode: 302, automatic: false });
  });

  it("imports all rows or none", async () => {
    await reset();
    await q.createRedirect({ from: "/old", to: "/x", statusCode: 301 });
    const result = await q.importRedirects([
      { line: 1, from: "/old", to: "/new", statusCode: 301 },
      { line: 2, from: "/legacy", to: "/old", statusCode: 301 },
    ]);
    expect(result).toEqual({ created: 1, updated: 1 });
    expect(await all()).toEqual([
      { from: "/legacy", to: "/new" },
      { from: "/old", to: "/new" },
    ]);

    await expect(
      q.importRedirects([
        { line: 1, from: "/p", to: "/q", statusCode: 301 },
        { line: 2, from: "/q", to: "/p", statusCode: 301 },
      ]),
    ).rejects.toThrow(/Line 2/);
    expect(await all()).toHaveLength(2);
  });

  it("filters the list by origin and search", async () => {
    await addSlugRedirect(db, "/renamed", "/new-name");
    const automatic = await q.listRedirects({ origin: "automatic" });
    expect(automatic.items.map((r) => r.fromPath)).toEqual(["/renamed"]);
    const search = await q.listRedirects({ q: "legacy" });
    expect(search.total).toBe(1);
  });

  it("treats paths that differ only in case as different redirects", async () => {
    await reset();
    await q.createRedirect({ from: "/About", to: "/about-us", statusCode: 301 });
    await q.createRedirect({ from: "/about", to: "/about-us", statusCode: 301 });
    expect(await all()).toHaveLength(2);
  });
});

describe("releasePath", () => {
  it("removes the redirect from a URL that new content now owns, and only that one", async () => {
    await db.delete(redirects);
    await addSlugRedirect(db, "/case-studies/old", "/case-studies/renamed");
    await addSlugRedirect(db, "/case-studies/other", "/case-studies/elsewhere");

    expect(await q.releasePath("/case-studies/old")).toBe(true);
    expect(await all()).toEqual([{ from: "/case-studies/other", to: "/case-studies/elsewhere" }]);
    expect(await q.releasePath("/case-studies/old")).toBe(false);
  });
});

describe("duplicate key errors", () => {
  it("name the unique index the write hit, as raised through drizzle", async () => {
    const { duplicateKeyIndex } = await import("@/db/errors");
    await db.delete(redirects);
    await db.insert(redirects).values({ fromPath: "/dup", toPath: "/a" });
    const error = await db
      .insert(redirects)
      .values({ fromPath: "/dup", toPath: "/b" })
      .catch((e: unknown) => e);
    expect(duplicateKeyIndex(error)).toBe("redirects_fromPath_unique");
  });
});

describe("gone (410) rows", () => {
  const reset = () => db.delete(redirects);
  const rows = async () =>
    (
      await db
        .select({ from: redirects.fromPath, to: redirects.toPath, code: redirects.statusCode })
        .from(redirects)
    ).sort((a, b) => a.from.localeCompare(b.from));

  it("marks a deleted URL gone, and redirects into it too", async () => {
    await reset();
    await addSlugRedirect(db, "/old-oven", "/products/ovens/deck");
    await q.markPathGone(db, "/products/ovens/deck");
    expect(await rows()).toEqual([
      { from: "/old-oven", to: null, code: 410 },
      { from: "/products/ovens/deck", to: null, code: 410 },
    ]);
  });

  it("is cleared when content goes live at the path again", async () => {
    await reset();
    await q.markPathGone(db, "/case-studies/hotel");
    expect(await q.releasePath("/case-studies/hotel")).toBe(true);
    expect(await rows()).toEqual([]);

    await q.markPathGone(db, "/case-studies/hotel");
    await addSlugRedirect(db, "/case-studies/old-hotel", "/case-studies/hotel");
    expect(await rows()).toEqual([
      { from: "/case-studies/old-hotel", to: "/case-studies/hotel", code: 301 },
    ]);
  });

  it("refuses hand-made redirects to a deleted URL, but can turn a gone row into a redirect", async () => {
    await reset();
    await q.markPathGone(db, "/gone");
    await expect(
      q.createRedirect({ from: "/a", to: "/gone", statusCode: 301 }),
    ).rejects.toMatchObject({ field: "toPath" });
    const [row] = await db.select().from(redirects);
    await q.updateRedirect(row.id, { from: "/gone", to: "/products", statusCode: 301 });
    expect(await rows()).toEqual([{ from: "/gone", to: "/products", code: 301 }]);
  });

  it("finds a redirect by any spelling and counts hits without touching updatedAt", async () => {
    await reset();
    await q.createRedirect({ from: "/café", to: "/about", statusCode: 302 });
    const match = await q.findRedirect(["/caf%C3%A9", "/café"]);
    expect(match).toMatchObject({ toPath: "/about", statusCode: 302 });
    const before = await q.getRedirect(match!.id);
    await q.recordRedirectHit(match!.id);
    const after = await q.getRedirect(match!.id);
    expect(after).toMatchObject({ hits: 1 });
    expect(after!.lastHitAt).toBeInstanceOf(Date);
    expect(after!.updatedAt.getTime()).toBe(before!.updatedAt.getTime());
    expect(await q.findRedirect(["/nope"])).toBeUndefined();
  });
});
