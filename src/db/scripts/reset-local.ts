/** Deletes the local libSQL file so migrate + seed start from nothing. Never touches Turso. */
import { rmSync } from "node:fs";

import { env } from "@/config/env";

const url = env.TURSO_DATABASE_URL;
if (!url.startsWith("file:")) {
  console.error(`Refusing to reset a non-local database (${url.split("//")[0]}//…).`);
  process.exit(1);
}

const path = url.slice("file:".length);
for (const suffix of ["", "-journal", "-shm", "-wal"]) rmSync(`${path}${suffix}`, { force: true });
console.log(`Removed ${path}`);
