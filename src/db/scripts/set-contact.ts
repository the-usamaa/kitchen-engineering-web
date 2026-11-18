/**
 * One-off: copies the contact details and social links from the seed (taken from the live
 * site) into the saved settings. Safe to re-run.
 *
 *   npm run db:contact
 */
import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { seedSettings } from "../seed-data/settings";
import { settings } from "../schema";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  for (const key of ["contact", "social"] as const) {
    const [row] = await db.select().from(settings).where(eq(settings.key, key));
    if (!row) {
      console.log(`No saved ${key} settings; the seed defaults apply.`);
      continue;
    }
    await db.update(settings).set({ value: seedSettings[key] }).where(eq(settings.key, key));
    console.log(`${key} updated.`);
  }
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
