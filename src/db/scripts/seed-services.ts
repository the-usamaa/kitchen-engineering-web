/**
 * Adds the services pages (parent plus five children) and brings every coded page's SEO
 * (title, description, focus and secondary keywords) in line with the keyword plan in
 * src/db/seed-data/pages.ts. Existing slugs and publish status are left alone. SEO fields
 * are overwritten, so run this once at rollout, not after editors have changed them.
 *
 *   npm run db:services              local database
 *   npm run db:services -- --allow-remote
 *   npm run db:services -- --missing-only   only add new pages; leave existing SEO as it is
 */
import { eq } from "drizzle-orm";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { pages } from "../schema";
import { seedCodedPages } from "../seed-data/pages";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  for (const key of CODED_PAGE_KEYS) {
    const want = seedCodedPages[key];
    const seo = {
      seoTitle: want.seoTitle,
      seoDescription: want.seoDescription,
      focusKeyword: want.focusKeyword,
      secondaryKeywords: want.secondaryKeywords,
    };
    const [row] = await db.select({ id: pages.id }).from(pages).where(eq(pages.key, key));
    if (row && process.argv.includes("--missing-only")) continue;
    if (row) {
      await db.update(pages).set(seo).where(eq(pages.id, row.id));
      console.log(`${key}: SEO updated`);
    } else {
      await db.insert(pages).values({
        key,
        title: want.title,
        slug: want.slug,
        status: "published",
        publishedAt: new Date(),
        ...seo,
      });
      console.log(`${key}: added at /${want.slug}`);
    }
  }
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
