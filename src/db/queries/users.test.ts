import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTestDatabase } from "@/test/mysql";

let cleanup: () => Promise<void>;

let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");
let q: typeof import("./users");
let auth: typeof import("./auth");

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
  q = await import("./users");
  auth = await import("./auth");
});

afterAll(() => cleanup?.());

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

describe("consumeResetToken", () => {
  it("returns the user once, then never again; expired tokens never", async () => {
    const user = await addUser("d@example.test", "editor");
    await auth.insertResetToken(user.id, "t2", new Date(Date.now() + 60_000));
    await auth.insertResetToken(user.id, "t3", new Date(Date.now() - 1_000));

    const [first, second] = await Promise.all([
      auth.consumeResetToken("t2"),
      auth.consumeResetToken("t2"),
    ]);
    expect([first, second].filter(Boolean)).toEqual([user.id]);
    expect(await auth.consumeResetToken("t3")).toBeUndefined();
    expect(await auth.consumeResetToken("missing")).toBeUndefined();
  });
});

describe("deleteUser", () => {
  it("hides the user, frees their email and signs them out, keeping the name", async () => {
    const user = await addUser("gone@example.test", "editor");
    await auth.insertSession({
      id: "s-gone",
      userId: user.id,
      expiresAt: new Date(Date.now() + 60_000),
      ipHash: null,
      userAgent: null,
    });
    await auth.insertResetToken(user.id, "t-gone", new Date(Date.now() + 60_000));

    expect(await q.deleteUser(user.id, "y")).toEqual({
      email: "gone@example.test",
      name: "gone@example.test",
      role: "editor",
    });
    expect(await q.getUserForAdmin(user.id)).toBeUndefined();
    expect((await q.listUsers({ q: "gone@" })).total).toBe(0);
    expect(await q.isEmailTaken("gone@example.test")).toBe(false);
    expect(
      await db.select().from(schema.sessions).where(eq(schema.sessions.userId, user.id)),
    ).toEqual([]);
    expect(await auth.isResetTokenUsable("t-gone")).toBe(false);

    const row = await auth.findUserById(user.id);
    expect(row).toMatchObject({
      name: "gone@example.test",
      email: `deleted-${user.id}@deleted.invalid`,
      passwordHash: "y",
      active: false,
    });
    expect(row?.deletedAt).toBeInstanceOf(Date);

    expect(await q.deleteUser(user.id, "z")).toBeUndefined();
    await q.updateUser(user.id, { name: "Back", role: "admin", active: true });
    expect((await auth.findUserById(user.id))?.active).toBe(false);
  });

  it("never deletes the last active admin, even when two delete each other", async () => {
    await db.update(schema.users).set({ role: "editor" });
    const one = await addUser("one@example.test", "admin");
    const two = await addUser("two@example.test", "admin");

    const results = await Promise.allSettled([
      q.deleteUser(one.id, "y"),
      q.deleteUser(two.id, "y"),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const left = await q.listUsers({ role: "admin", status: "active" });
    expect(left.total).toBe(1);
    await expect(q.deleteUser(left.items[0].id, "y")).rejects.toBeInstanceOf(q.LastAdminError);
  });
});
