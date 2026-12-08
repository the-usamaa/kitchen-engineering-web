/**
 * Adds categories and products from content/launch/catalogue.json that are not in the
 * database yet (matched by slug and SKU), without resetting it. Safe to re-run. Images are
 * reused by original filename, so re-running uploads nothing twice. Existing rows are untouched.
 *
 *   npm run db:launch-extras              local database
 *   npm run db:launch-extras -- --allow-remote
 */
import path from "node:path";

import { eq, inArray } from "drizzle-orm";

import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { media, productCategories, products } from "../schema";
import { launchImage, launchTemplateValues, loadLaunch } from "../seed-data/launch";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const launch = loadLaunch();
  const published = { status: "published" as const, publishedAt: new Date() };

  const files = [
    ...launch.categories.map((c) => c.image),
    ...launch.products.flatMap((p) => [
      ...p.images,
      ...(p.features ?? []).flatMap((f) => (f.image ? [path.basename(f.image)] : [])),
    ]),
  ];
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

  const categoryIds = new Map(
    (
      await db
        .select({ id: productCategories.id, slug: productCategories.slug })
        .from(productCategories)
    ).map((c) => [c.slug, c.id]),
  );
  let order = categoryIds.size;
  for (const c of launch.categories) {
    if (categoryIds.has(c.slug)) continue;
    const imageId = await upload(c.image, c.name);
    const [row] = await db
      .insert(productCategories)
      .values({
        name: c.name,
        slug: c.slug,
        description: c.description,
        seoTitle: c.seoTitle ?? null,
        seoDescription: c.seoDescription ?? null,
        focusKeyword: c.focusKeyword ?? null,
        secondaryKeywords: c.secondaryKeywords ?? null,
        imageId,
        sortOrder: order++,
        ...published,
      })
      .$returningId();
    categoryIds.set(c.slug, row.id);
    console.log(`category ${c.name}`);
  }

  const known = new Set((await db.select({ sku: products.sku }).from(products)).map((p) => p.sku));
  let sort = known.size;
  const added: string[] = [];
  for (const p of launch.products) {
    if (known.has(p.sku)) continue;
    const ids: number[] = [];
    for (const file of p.images) ids.push(await upload(file, p.alt));
    const featureIds: (number | null)[] = [];
    for (const f of p.features ?? [])
      featureIds.push(f.image ? await upload(f.image, f.alt ?? p.title) : null);
    await db.insert(products).values({
      title: p.title,
      slug: p.slug,
      sku: p.sku,
      categoryId: categoryIds.get(p.category)!,
      ...launchTemplateValues(p, featureIds),
      imageIds: ids,
      priceDisplay: "on_request",
      availability: "in_stock",
      featured: false,
      sortOrder: sort++,
      ...published,
    });
    added.push(p.slug);
    console.log(`product ${p.sku} ${p.title}`);
  }
  // Related products: the others in the same category, for every product in a category that grew.
  const grown = new Set(
    launch.products.filter((p) => added.includes(p.slug)).map((p) => p.category),
  );
  for (const category of grown) {
    const inCategory = launch.products.filter((p) => p.category === category);
    const rows = await db
      .select({ id: products.id, slug: products.slug, related: products.relatedProductIds })
      .from(products)
      .where(
        inArray(
          products.slug,
          inCategory.map((p) => p.slug),
        ),
      );
    for (const row of rows) {
      await db
        .update(products)
        // Keeps relations already set in the dashboard and adds the new neighbours.
        .set({
          relatedProductIds: [
            ...new Set([
              ...(row.related ?? []),
              ...rows.filter((r) => r.id !== row.id).map((r) => r.id),
            ]),
          ],
        })
        .where(eq(products.id, row.id));
    }
  }
  console.log(`Added ${added.length} products. Restart the server to clear cached catalogue data.`);
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
