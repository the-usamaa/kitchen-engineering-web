/**
 * Drops and recreates the local database (and deletes local uploads) so migrate + seed
 * start from nothing. Refuses any host other than this machine; never touches Hostinger.
 */
import { rmSync } from "node:fs";
import pathModule from "node:path";

import mysql from "mysql2/promise";

import { env } from "@/config/env";
import { databaseName, isLocalDatabaseUrl } from "@/db/url";

async function reset() {
  const url = env.DATABASE_URL;
  const name = databaseName(url);
  if (!isLocalDatabaseUrl(url)) {
    throw new Error(`Refusing to reset a non-local database (${new URL(url).hostname}).`);
  }
  if (!/^\w+$/.test(name))
    throw new Error("DATABASE_URL must name a database, e.g. /kitchen_engineering");

  const connection = await mysql.createConnection({ uri: url });
  try {
    await connection.query(`DROP DATABASE IF EXISTS \`${name}\``);
    await connection.query(
      `CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await connection.end();
  }
  console.log(`Recreated database ${name}`);

  // Only the default development folder: a MEDIA_DIR is never wiped from here.
  if (!env.MEDIA_DIR) {
    rmSync(pathModule.join(process.cwd(), ".uploads"), { recursive: true, force: true });
    console.log("Removed .uploads");
  }
}

reset().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
