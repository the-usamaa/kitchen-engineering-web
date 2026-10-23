import { randomBytes } from "node:crypto";

import mysql from "mysql2/promise";

import { databaseName, isTestDatabaseName } from "@/db/url";

/**
 * A real database for a test file, migrated with the real migrations, so the SQL is
 * exercised on the same engine family as production (docs/05).
 *
 * TEST_DATABASE_URL without a database name (mysql://ke:…@127.0.0.1:3306/): each file
 * creates a throwaway ke_test_<random> database and drops it afterwards.
 * With a name (e.g. a ke_test database made in Hostinger hPanel, where users can't
 * create databases): its tables are dropped and re-migrated, and vitest runs the
 * files one at a time (vitest.config.mts).
 *
 * Connections are opened per step rather than held: Hostinger closes connections
 * idle for 20 s, which is shorter than a test file.
 *
 * Call in beforeAll, before importing anything that loads "@/db/client".
 */
export async function useTestDatabase(): Promise<{ cleanup: () => Promise<void> }> {
  const base = process.env.TEST_DATABASE_URL;
  if (!base) {
    throw new Error(
      "TEST_DATABASE_URL is not set. Start local MySQL (npm run mysql:start) and see docs/06 → Local database.",
    );
  }

  const fixed = databaseName(base);
  // Every table in a named database is dropped, so only accept names that are clearly for tests.
  if (fixed && !isTestDatabaseName(fixed)) {
    throw new Error(
      `TEST_DATABASE_URL names "${fixed}", which doesn't look like a test database (expected ke_test or <prefix>_ke_test). Refusing to drop its tables.`,
    );
  }
  const name = fixed || `ke_test_${randomBytes(6).toString("hex")}`;
  await withConnection(base, (admin) =>
    fixed
      ? dropAllTables(admin, name)
      : admin.query(`CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`),
  );

  const url = new URL(base);
  url.pathname = `/${name}`;
  process.env.DATABASE_URL = url.toString();

  const { db, closeDb } = await import("@/db/client");
  const { migrate } = await import("drizzle-orm/mysql2/migrator");
  await migrate(db, { migrationsFolder: "src/db/migrations" });

  return {
    async cleanup() {
      await closeDb();
      await withConnection(base, (admin) =>
        fixed ? dropAllTables(admin, name) : admin.query(`DROP DATABASE IF EXISTS \`${name}\``),
      );
    },
  };
}

async function withConnection(uri: string, run: (c: mysql.Connection) => Promise<unknown>) {
  const connection = await mysql.createConnection({ uri });
  try {
    await run(connection);
  } finally {
    await connection.end();
  }
}

async function dropAllTables(connection: mysql.Connection, schema: string) {
  const [rows] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?",
    [schema],
  );
  if (rows.length === 0) return;
  await connection.query(`USE \`${schema}\``);
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const { name } of rows) await connection.query(`DROP TABLE \`${name}\``);
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
}
