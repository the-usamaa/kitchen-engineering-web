import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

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
    env: {
      AUTH_SECRET: "test-secret-that-is-at-least-32-characters-long",
      TURSO_DATABASE_URL: "file::memory:",
    },
  },
});
