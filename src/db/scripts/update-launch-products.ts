/**
 * Applies content/launch/catalogue.json to products that already exist (matched by SKU),
 * without resetting the database: template fields, SEO description, any gallery or feature
 * images not uploaded yet. Images are matched by original filename, so re-running it does not
 * upload duplicates. Prices, status, related products and admin edits to other fields stay.
 *
 *   npm run db:launch-products              local database
 *   npm run db:launch-products -- --allow-remote
 */
import path from "node:path";

import { eq, inArray } from "drizzle-orm";

import { CACHE_TAGS } from "@/config/cache-tags";
import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { media, products } from "../schema";
import { launchImage, launchTemplateValues, loadLaunch } from "../seed-data/launch";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const launch = loadLaunch();

  // Reuse an upload with the same filename instead of storing the image twice.
  const files = launch.products.flatMap((p) => [
    ...p.images,
    ...(p.features ?? []).map((f) => path.basename(f.image)),
  ]);
  const existing = await db
    .select({ id: media.id, name: media.originalFilename })
    .from(media)
    .where(inArray(media.originalFilename, files));
  const byName = new Map(existing.map((m) => [m.name, m.id]));
  const upload = async (file: string, alt: string) => {
    const name = path.basename(file);
    const known = byName.get(name);
    if (known) return known;
    const { id } = await uploadMedia(launchImage(file), name, null, alt);
    byName.set(name, id);
    return id;
  };

  let updated = 0;
  for (const p of launch.products) {
    const [row] = await db
      .select({ id: products.id, imageIds: products.imageIds })
      .from(products)
      .where(eq(products.sku, p.sku));
    if (!row) {
      console.warn(`skip ${p.sku}: not in the database`);
      continue;
    }
    const gallery = [...row.imageIds];
    for (const file of p.images) {
      const id = await upload(file, p.alt);
      if (!gallery.includes(id)) gallery.push(id);
    }
    const featureIds: number[] = [];
    for (const f of p.features ?? []) featureIds.push(await upload(f.image, f.alt));

    await db
      .update(products)
      .set({ ...launchTemplateValues(p, featureIds), imageIds: gallery })
      .where(eq(products.id, row.id));
    updated++;
    console.log(`${p.sku} ${p.title}: ${featureIds.length} tiles, ${gallery.length} images`);
  }
  console.log(
    `Updated ${updated} products. Restart the server (or save any product in the dashboard) to clear the "${CACHE_TAGS.products}" cache.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
