import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

// A throwaway SQLite file, migrated with the real migrations, so the SQL is exercised.
const dir = mkdtempSync(path.join(tmpdir(), "ke-redirects-"));
process.env.TURSO_DATABASE_URL = `file:${path.join(dir, "test.db")}`;

let db: typeof import("@/db/client").db;
let redirects: typeof import("@/db/schema").redirects;
let addSlugRedirect: typeof import("./redirects").addSlugRedirect;

beforeAll(async () => {
  ({ db } = await import("@/db/client"));
  ({ redirects } = await import("@/db/schema"));
  ({ addSlugRedirect } = await import("./redirects"));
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
