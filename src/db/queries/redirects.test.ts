import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

// A throwaway SQLite file, migrated with the real migrations, so the SQL is exercised.
const dir = mkdtempSync(path.join(tmpdir(), "ke-redirects-"));
process.env.TURSO_DATABASE_URL = `file:${path.join(dir, "test.db")}`;

let db: typeof import("@/db/client").db;
let redirects: typeof import("@/db/schema").redirects;
let q: typeof import("./redirects");
let addSlugRedirect: typeof import("./redirects").addSlugRedirect;

beforeAll(async () => {
  ({ db } = await import("@/db/client"));
  ({ redirects } = await import("@/db/schema"));
  q = await import("./redirects");
  ({ addSlugRedirect } = q);
  const { migrate } = await import("drizzle-orm/libsql/migrator");
  await migrate(db, { migrationsFolder: "src/db/migrations" });
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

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
});
