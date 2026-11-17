/**
 * One-off: renames "Products" wording in saved settings (header and footer links) to the
 * Catalogue / Equipment names. Safe to re-run.
 *
 *   npm run db:rename-labels
 */
import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { settings } from "../schema";
import { isLocalDatabaseUrl } from "../url";

const RENAMES: Record<string, string> = {
  Products: "Catalogue",
  "All products": "All equipment",
};

function rename(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(rename);
  if (node && typeof node === "object") {
    return Object.fromEntries(
      Object.entries(node).map(([k, v]) => [
        k,
        (k === "label" || k === "heading") && typeof v === "string" ? (RENAMES[v] ?? v) : rename(v),
      ]),
    );
  }
  return node;
}

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const [row] = await db.select().from(settings).where(eq(settings.key, "navigation"));
  if (!row) return console.log("No saved navigation settings; nothing to rename.");
  const next = rename(row.value);
  if (JSON.stringify(next) === JSON.stringify(row.value)) return console.log("Already up to date.");
  await db.update(settings).set({ value: next }).where(eq(settings.key, "navigation"));
  console.log("Navigation labels updated.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
