import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";
import { defineConfig } from "vitest/config";

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

// Only TEST_DATABASE_URL is taken from .env.local: tests must never see the dev DATABASE_URL.
const localEnv = (() => {
  try {
    return parse(readFileSync(".env.local"));
  } catch {
    return {};
  }
})();
const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? localEnv.TEST_DATABASE_URL;
// A URL that names a database means one shared database (e.g. on Hostinger): files must take turns.
const sharedTestDatabase = Boolean(testDatabaseUrl && new URL(testDatabaseUrl).pathname.length > 1);

export default defineConfig({
  resolve: {
    alias: {
      "@": src(""),
      // `server-only` throws outside React Server Components; tests run plain Node.
      "server-only": src("test/server-only-stub.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    passWithNoTests: true,
    fileParallelism: !sharedTestDatabase,
    // A remote database (Hostinger, ~1 s per connection) makes multi-query tests slow, not wrong.
    testTimeout: sharedTestDatabase ? 30_000 : 5_000,
    // Creating and migrating a database takes a few seconds.
    hookTimeout: 60_000,
    env: {
      AUTH_SECRET: "test-secret-that-is-at-least-32-characters-long",
      // Placeholder so env validation passes; the pool connects lazily, and DB tests
      // point it at their own database (src/test/mysql.ts).
      DATABASE_URL: "mysql://unused@127.0.0.1:1/unused",
      ...(testDatabaseUrl ? { TEST_DATABASE_URL: testDatabaseUrl } : {}),
    },
  },
});
