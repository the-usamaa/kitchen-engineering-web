import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// A throwaway SQLite file, migrated with the real migrations, so the SQL is exercised.
const dir = mkdtempSync(path.join(tmpdir(), "ke-users-"));
process.env.TURSO_DATABASE_URL = `file:${path.join(dir, "test.db")}`;

let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");
let q: typeof import("./users");
let auth: typeof import("./auth");

beforeAll(async () => {
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
  q = await import("./users");
  auth = await import("./auth");
  const { migrate } = await import("drizzle-orm/libsql/migrator");
  await migrate(db, { migrationsFolder: "src/db/migrations" });
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

const addUser = (email: string, role: "admin" | "editor") =>
  auth.createUser({ email, name: email, role, passwordHash: "x" });

describe("updateUser", () => {
  it("never leaves the dashboard without an active admin", async () => {
    const admin = await addUser("a@example.test", "admin");
    await expect(
      q.updateUser(admin.id, { name: "A", role: "editor", active: true }),
    ).rejects.toBeInstanceOf(q.LastAdminError);
    await expect(
      q.updateUser(admin.id, { name: "A", role: "admin", active: false }),
    ).rejects.toBeInstanceOf(q.LastAdminError);

    const second = await addUser("b@example.test", "admin");
    await q.updateUser(admin.id, { name: "A", role: "editor", active: true });
    expect((await q.getUserForAdmin(admin.id))?.role).toBe("editor");
    await expect(
      q.updateUser(second.id, { name: "B", role: "admin", active: false }),
    ).rejects.toBeInstanceOf(q.LastAdminError);
  });

  it("signs a deactivated user out and voids their reset links", async () => {
    const editor = await addUser("c@example.test", "editor");
    await auth.insertSession({
      id: "s1",
      userId: editor.id,
      expiresAt: new Date(Date.now() + 60_000),
      ipHash: null,
      userAgent: null,
    });
    await auth.insertResetToken(editor.id, "t1", new Date(Date.now() + 60_000));

    await q.updateUser(editor.id, { name: "C", role: "editor", active: false });
    expect(
      await db.select().from(schema.sessions).where(eq(schema.sessions.userId, editor.id)),
    ).toEqual([]);
    expect(await auth.isResetTokenUsable("t1")).toBe(false);
  });

  it("lists, filters and spots taken emails case-insensitively", async () => {
    expect((await q.listUsers({ status: "inactive" })).items.map((u) => u.email)).toEqual([
      "c@example.test",
    ]);
    expect((await q.listUsers({ role: "admin" })).total).toBe(1);
    expect((await q.listUsers({ q: "b@" })).total).toBe(1);
    expect(await q.isEmailTaken(" B@Example.TEST ")).toBe(true);
  });
});
