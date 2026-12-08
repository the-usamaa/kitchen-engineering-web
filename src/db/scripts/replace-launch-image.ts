/**
 * Swaps the file behind a product image that is already in the media library, by its original
 * filename in content/launch/images (sync-catalogue matches by filename, so it never replaces a
 * file that exists). Every place that uses the image shows the new file.
 *
 *   npm run db:replace-image -- curved-glass-cake-display-chiller-in-use.jpg
 *   npm run db:replace-image -- <file> --allow-remote
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { replaceMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { media } from "../schema";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (!files.length) throw new Error("Pass one or more filenames from content/launch/images.");
  for (const file of files) {
    const rows = await db.select().from(media).where(eq(media.originalFilename, file));
    if (!rows.length) {
      console.log(`not in the media library: ${file}`);
      continue;
    }
    // Feature close-ups live in a subfolder but are stored under their bare filename.
    const dir = path.join(process.cwd(), "content/launch/images");
    const inRoot = path.join(dir, file);
    const buffer = await readFile(existsSync(inRoot) ? inRoot : path.join(dir, "features", file));
    for (const row of rows) {
      await replaceMedia(row.id, buffer, file);
      console.log(`replaced #${row.id} ${file}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
