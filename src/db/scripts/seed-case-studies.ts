/**
 * Replaces all case studies with the five showcase projects (fictional, AI placeholder photos)
 * and uploads their images through the real media pipeline. Existing case studies are removed:
 * this is sample data for development and previews.
 *
 *   npm run db:case-studies              local database
 *   npm run db:case-studies -- --allow-remote
 */
import { readFileSync } from "node:fs";

import { eq, inArray } from "drizzle-orm";

import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { caseStudies, media } from "../schema";
import {
  PHOTOS,
  showcaseImage,
  showcaseStudies,
  type Photo,
} from "../seed-data/case-study-showcase";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to change a remote database without --allow-remote.");
  }

  // Reuse an upload with the same filename so re-running never stores an image twice.
  const names = showcaseStudies.flatMap((s) => PHOTOS.map((p) => `cs-${s.slug}-${p}.jpg`));
  const known = await db
    .select({ id: media.id, name: media.originalFilename })
    .from(media)
    .where(inArray(media.originalFilename, names));
  const byName = new Map(known.map((m) => [m.name, m.id]));
  const upload = async (slug: string, photo: Photo, alt: string) => {
    const name = `cs-${slug}-${photo}.jpg`;
    const have = byName.get(name);
    if (have) return have;
    const { id } = await uploadMedia(readFileSync(showcaseImage(slug, photo)), name, null, alt);
    byName.set(name, id);
    return id;
  };

  const images = new Map<string, Record<Photo, number>>();
  for (const s of showcaseStudies) {
    const ids = {} as Record<Photo, number>;
    for (const photo of PHOTOS) ids[photo] = await upload(s.slug, photo, s.alts[photo]);
    images.set(s.slug, ids);
    console.log(`uploaded ${s.slug}`);
  }

  await db.delete(caseStudies);
  const now = new Date();
  const ids = new Map<string, number>();
  for (const [index, s] of showcaseStudies.entries()) {
    const im = images.get(s.slug)!;
    const { lines, headings, alts: _alts, projectDate, ...fields } = s;
    void _alts;
    const [row] = await db
      .insert(caseStudies)
      .values({
        ...fields,
        projectDate: new Date(`${projectDate}T00:00:00+05:00`),
        featuredImageId: im.cover,
        beforeImageId: im.before,
        afterImageId: im.result,
        // Challenge, build, result. Each of the five photos is used once: cover, before/after, detail, build.
        chapters: [
          { line: lines[0], heading: headings[0], imageId: im.before },
          { line: lines[1], heading: headings[1], imageId: im.build },
          { line: lines[2], heading: headings[2], imageId: im.detail },
        ],
        galleryIds: [],
        sortOrder: index,
        status: "published",
        publishedAt: now,
      })
      .$returningId();
    ids.set(s.slug, row.id);
  }
  // Related: the three others, nearest first.
  for (const [i, s] of showcaseStudies.entries()) {
    const related = showcaseStudies
      .map((_, k) => showcaseStudies[(i + 1 + k) % showcaseStudies.length])
      .filter((o) => o.slug !== s.slug)
      .slice(0, 3)
      .map((o) => ids.get(o.slug)!);
    await db
      .update(caseStudies)
      .set({ relatedCaseStudyIds: related })
      .where(eq(caseStudies.id, ids.get(s.slug)!));
  }
  console.log(`seeded ${showcaseStudies.length} case studies`);
  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
