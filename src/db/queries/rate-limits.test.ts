import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTestDatabase } from "@/test/mysql";

let cleanup: () => Promise<void>;
let db: typeof import("@/db/client").db;
let rateLimits: typeof import("@/db/schema").rateLimits;
let consumeRateLimit: typeof import("./rate-limits").consumeRateLimit;

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  ({ rateLimits } = await import("@/db/schema"));
  ({ consumeRateLimit } = await import("./rate-limits"));
});

afterAll(() => cleanup?.());

const MINUTE = 60_000;

describe("consumeRateLimit", () => {
  it("allows up to the limit in a window, then refuses with a retry time", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await consumeRateLimit("login:a", 3, MINUTE));
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    expect(results[3].retryAfterSeconds).toBeGreaterThan(55);
    expect(results[3].retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("counts keys separately", async () => {
    expect((await consumeRateLimit("login:b", 1, MINUTE)).allowed).toBe(true);
    expect((await consumeRateLimit("login:c", 1, MINUTE)).allowed).toBe(true);
    expect((await consumeRateLimit("login:b", 1, MINUTE)).allowed).toBe(false);
  });

  it("starts a new window once the old one has expired", async () => {
    await consumeRateLimit("login:d", 1, MINUTE);
    expect((await consumeRateLimit("login:d", 1, MINUTE)).allowed).toBe(false);

    await db
      .update(rateLimits)
      .set({ resetAt: new Date(Date.now() - 1000) })
      .where(eq(rateLimits.key, "login:d"));
    const result = await consumeRateLimit("login:d", 1, MINUTE);
    expect(result).toEqual({ allowed: true, retryAfterSeconds: 60 });
    const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, "login:d"));
    expect(row.count).toBe(1);
  });

  it("stays exact under concurrent requests", async () => {
    const results = await Promise.all(
      Array.from({ length: 12 }, () => consumeRateLimit("form:e", 5, MINUTE)),
    );
    expect(results.filter((r) => r.allowed)).toHaveLength(5);
    const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, "form:e"));
    expect(row.count).toBe(12);
  });
});

describe("deleteExpiredRateLimits", () => {
  it("removes expired windows and keeps current ones", async () => {
    const { deleteExpiredRateLimits } = await import("./rate-limits");
    await consumeRateLimit("prune:old", 5, MINUTE);
    await consumeRateLimit("prune:current", 5, MINUTE);
    await db
      .update(rateLimits)
      .set({ resetAt: new Date(Date.now() - MINUTE) })
      .where(eq(rateLimits.key, "prune:old"));

    await deleteExpiredRateLimits();

    const keys = (await db.select({ key: rateLimits.key }).from(rateLimits)).map((r) => r.key);
    expect(keys).not.toContain("prune:old");
    expect(keys).toContain("prune:current");
  });
});
