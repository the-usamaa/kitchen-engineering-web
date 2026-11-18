/**
 * One-off: sets the saved header links to the approved order (adds Contact). Safe to re-run.
 *
 *   npm run db:header-nav
 */
import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { settings } from "../schema";
import { isLocalDatabaseUrl } from "../url";

const HEADER = [
  { label: "Catalogue", url: "/products" },
  { label: "Kitchen Setup", url: "/commercial-kitchen-setup" },
  { label: "Case Studies", url: "/case-studies" },
  { label: "About", url: "/about" },
  { label: "FAQs", url: "/faqs" },
  { label: "Contact", url: "/contact" },
];

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const [row] = await db.select().from(settings).where(eq(settings.key, "navigation"));
  if (!row) return console.log("No saved navigation settings; the seed defaults apply.");
  const next = { ...(row.value as Record<string, unknown>), header: HEADER };
  await db.update(settings).set({ value: next }).where(eq(settings.key, "navigation"));
  console.log("Header links updated.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
