import { randomBytes } from "node:crypto";

import mysql from "mysql2/promise";

import { databaseName } from "@/db/url";

/**
 * A real database for a test file, migrated with the real migrations, so the SQL is
 * exercised on the same engine family as production (docs/05).
 *
 * TEST_DATABASE_URL without a database name (mysql://ke:…@127.0.0.1:3306/): each file
 * creates a throwaway ke_test_<random> database and drops it afterwards.
 * With a name (e.g. a ke_test database made in Hostinger hPanel, where users can't
 * create databases): its tables are dropped and re-migrated, and files take turns
 * through a named lock.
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
  const name = fixed || `ke_test_${randomBytes(6).toString("hex")}`;
  const admin = await mysql.createConnection({ uri: base, multipleStatements: false });

  if (fixed) {
    const [[{ locked }]] = await admin.query<mysql.RowDataPacket[]>(
      "SELECT GET_LOCK('ke_test_suite', 600) AS locked",
    );
    if (locked !== 1) throw new Error("Timed out waiting for the shared test database");
    await dropAllTables(admin, name);
  } else {
    await admin.query(
      `CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  }

  const url = new URL(base);
  url.pathname = `/${name}`;
  process.env.DATABASE_URL = url.toString();

  const { db, closeDb } = await import("@/db/client");
  const { migrate } = await import("drizzle-orm/mysql2/migrator");
  await migrate(db, { migrationsFolder: "src/db/migrations" });

  return {
    async cleanup() {
      await closeDb();
      if (fixed) {
        await dropAllTables(admin, name);
        await admin.query("SELECT RELEASE_LOCK('ke_test_suite')");
      } else {
        await admin.query(`DROP DATABASE IF EXISTS \`${name}\``);
      }
      await admin.end();
    },
  };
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
