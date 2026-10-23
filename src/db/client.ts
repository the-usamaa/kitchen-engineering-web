import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

import { env } from "@/config/env";
import * as schema from "./schema";

const pool = mysql.createPool({
  uri: env.DATABASE_URL,
  connectionLimit: env.DATABASE_POOL_SIZE,
  // Hostinger's MySQL accounts allow few concurrent connections; idle ones are released.
  maxIdle: 2,
  // Below Hostinger's 20 s wait_timeout, so the pool drops idle connections before the
  // server does instead of handing out dead ones (docs/06 → Server settings).
  idleTimeout: 15_000,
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

/** Closes the pool so CLI scripts and tests can exit. */
export const closeDb = () => pool.end();
