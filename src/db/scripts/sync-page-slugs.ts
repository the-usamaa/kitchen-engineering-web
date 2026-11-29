/**
 * Brings the coded pages' title, URL slug and SEO description in line with the seed data
 * (src/db/seed-data/pages.ts) where the slug differs, and adds a 301 from the old address.
 * Safe to re-run; pages whose slug already matches are left alone, so dashboard edits to them stay.
 *
 *   npm run db:page-slugs              local database
 *   npm run db:page-slugs -- --allow-remote
 */
import { eq } from "drizzle-orm";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { env } from "@/config/env";
import { codedPagePath } from "@/lib/content/paths";
import { closeDb, db } from "../client";
import { pages, redirects } from "../schema";
import { seedCodedPages } from "../seed-data/pages";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  for (const key of CODED_PAGE_KEYS) {
    const want = seedCodedPages[key];
    const [row] = await db.select().from(pages).where(eq(pages.key, key));
    if (!row || row.slug === want.slug) continue;
    await db
      .update(pages)
      .set({ title: want.title, slug: want.slug, seoDescription: want.seoDescription })
      .where(eq(pages.key, key));
    if (row.slug !== "home") {
      await db
        .insert(redirects)
        .values({
          fromPath: codedPagePath(key, row.slug),
          toPath: codedPagePath(key, want.slug),
          statusCode: 301,
          automatic: true,
        })
        .onDuplicateKeyUpdate({ set: { toPath: codedPagePath(key, want.slug) } });
    }
    console.log(`${key}: /${row.slug} -> /${want.slug}`);
  }
  console.log("pages in line with the seed data.");
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
