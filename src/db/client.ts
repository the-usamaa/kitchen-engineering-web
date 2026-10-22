import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

import { env } from "@/config/env";
import * as schema from "./schema";

const pool = mysql.createPool({
  uri: env.DATABASE_URL,
  connectionLimit: env.DATABASE_POOL_SIZE,
  // Hostinger's MySQL accounts allow few concurrent connections; idle ones are released.
  maxIdle: 2,
  idleTimeout: 60_000,
  enableKeepAlive: true,
});

// Timestamps are UTC end to end: drizzle reads DATETIME as UTC, so DB-side defaults
// (CURRENT_TIMESTAMP, UTC_TIMESTAMP arithmetic) must run in UTC too.
pool.pool.on("connection", (connection) => {
  connection.query("SET time_zone = '+00:00'");
});

// casing maps camelCase TS fields to snake_case columns, so schema files never repeat column names.
// mode "default" = MySQL/MariaDB (not PlanetScale).
export const db = drizzle({ client: pool, schema, casing: "snake_case", mode: "default" });

export type Db = typeof db;

/** Closes the pool so CLI scripts and tests can exit. */
export const closeDb = () => pool.end();
