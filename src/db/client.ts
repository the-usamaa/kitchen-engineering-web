import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

import { env } from "@/config/env";
import * as schema from "./schema";

const client = createClient({
  url: env.TURSO_DATABASE_URL,
  authToken: env.TURSO_AUTH_TOKEN,
});

// casing maps camelCase TS fields to snake_case columns, so schema files never repeat column names.
export const db = drizzle({ client, schema, casing: "snake_case" });

export type Db = typeof db;
