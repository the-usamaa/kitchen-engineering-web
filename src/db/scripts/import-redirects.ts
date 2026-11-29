/**
 * Loads the old WordPress URLs' redirects (content/launch/old-site-redirects.csv) into the
 * redirects table. A redirect from the same old path is replaced, so it is safe to re-run
 * after editing the file. 301 = same page; 302 = stand-in until a matching product exists.
 *
 *   npm run db:redirects
 */
import { readFile } from "node:fs/promises";

import { env } from "@/config/env";
import { parseRedirectImport } from "@/lib/content/redirect-path";
import { closeDb } from "../client";
import { importRedirects } from "../queries/redirects";
import { isLocalDatabaseUrl } from "../url";

const FILE = "content/launch/old-site-redirects.csv";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const { rows, errors } = parseRedirectImport(await readFile(FILE, "utf8"));
  if (errors.length) {
    throw new Error(errors.map((e) => `Line ${e.line}: ${e.message}`).join("\n"));
  }
  const { created, updated } = await importRedirects(
    rows.map(({ line, from, to, statusCode }) => ({ line, from, to, statusCode })),
  );
  console.log(`Redirects: ${created} added, ${updated} updated.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
