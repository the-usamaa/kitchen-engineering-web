/**
 * Replaces all blog posts with five sample articles (reusing existing project photos) and
 * uploads their images through the real media pipeline. Sample data for development and previews.
 *
 *   npm run db:blog              local database
 *   npm run db:blog -- --allow-remote
 */
import { readFileSync } from "node:fs";

import { inArray } from "drizzle-orm";

import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { blogPosts, media } from "../schema";
import { blogImage, showcasePosts } from "../seed-data/blog-showcase";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to change a remote database without --allow-remote.");
  }

  // Reuse an upload with the same filename so re-running never stores an image twice.
  const names = showcasePosts.map((p) => `blog-${p.slug}.jpg`);
  const known = await db
    .select({ id: media.id, name: media.originalFilename })
    .from(media)
    .where(inArray(media.originalFilename, names));
  const byName = new Map(known.map((m) => [m.name, m.id]));

  const imageIds = new Map<string, number>();
  for (const p of showcasePosts) {
    const name = `blog-${p.slug}.jpg`;
    let id = byName.get(name);
    if (!id) {
      ({ id } = await uploadMedia(readFileSync(blogImage(p.image)), name, null, p.alt));
    }
    imageIds.set(p.slug, id);
    console.log(`image ${p.slug}`);
  }

  await db.delete(blogPosts);
  const ids = new Map<string, number>();
  for (const p of showcasePosts) {
    const [row] = await db
      .insert(blogPosts)
      .values({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        body: p.body,
        category: p.category,
        tags: p.tags,
        featuredImageId: imageIds.get(p.slug)!,
        authorName: "Kitchen Engineering team",
        featured: p.featured ?? false,
        status: "published",
        publishedAt: new Date(`${p.publishedAt}T09:00:00+05:00`),
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        focusKeyword: p.focusKeyword,
      })
      .$returningId();
    ids.set(p.slug, row.id);
  }
  console.log(`seeded ${showcasePosts.length} blog posts`);
  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
