/**
 * Applies content/launch/catalogue.json (categories and products, matched by slug/oldSlug and
 * SKU) to an existing database without resetting it: names, slugs, SEO, copy, specs, images,
 * features, related products. Renamed slugs and moved products get a 301 (docs/03). Prices,
 * status of existing products and admin edits to other fields stay; products that are new to
 * the database are created as drafts unless `--publish` is passed (publishes everything in the
 * file). Images are matched by original filename, so re-running never uploads duplicates.
 *
 *   npm run db:launch-products                      local database
 *   npm run db:launch-products -- --publish         also publish every product and category
 *   npm run db:launch-products -- --allow-remote
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import { eq, inArray, or } from "drizzle-orm";

import { CACHE_TAGS } from "@/config/cache-tags";
import { env } from "@/config/env";
import { addSlugRedirect } from "@/db/queries/redirects";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { media, productCategories, products } from "../schema";
import { launchImage, launchTemplateValues, loadLaunch } from "../seed-data/launch";
import { isLocalDatabaseUrl } from "../url";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const publish = process.argv.includes("--publish");
  const launch = loadLaunch();

  // Files renamed for SEO (content/launch/renames.json: old name -> new name). Media uploaded
  // under an old name is renamed in place, so nothing is uploaded twice.
  const renames = JSON.parse(
    readFileSync(path.join(process.cwd(), "content/launch/renames.json"), "utf8"),
  ) as Record<string, string>;
  for (const [oldName, newName] of Object.entries(renames)) {
    const [taken] = await db
      .select({ id: media.id })
      .from(media)
      .where(eq(media.originalFilename, newName));
    if (!taken) {
      await db
        .update(media)
        .set({ originalFilename: newName })
        .where(eq(media.originalFilename, oldName));
    }
  }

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

  const now = new Date();
  // ---- categories
  const categoryId = new Map<string, number>();
  for (const [index, c] of launch.categories.entries()) {
    const [row] = await db
      .select({ id: productCategories.id, slug: productCategories.slug })
      .from(productCategories)
      .where(
        or(
          eq(productCategories.slug, c.slug),
          ...(c.oldSlug ? [eq(productCategories.slug, c.oldSlug)] : []),
        ),
      );
    const values = {
      name: c.name,
      slug: c.slug,
      description: c.description,
      seoTitle: c.seoTitle ?? null,
      seoDescription: c.seoDescription ?? null,
      focusKeyword: c.focusKeyword ?? null,
      secondaryKeywords: c.secondaryKeywords ?? null,
      imageId: await upload(c.image, c.name),
      sortOrder: index,
    };
    if (row) {
      await db.transaction(async (tx) => {
        await tx.update(productCategories).set(values).where(eq(productCategories.id, row.id));
        if (row.slug !== c.slug) {
          await addSlugRedirect(tx, `/products/${row.slug}`, `/products/${c.slug}`);
        }
      });
      categoryId.set(c.slug, row.id);
    } else {
      const [made] = await db
        .insert(productCategories)
        .values({ ...values, status: "published", publishedAt: now })
        .$returningId();
      categoryId.set(c.slug, made.id);
    }
  }

  // ---- products
  const slugOfCategory = new Map<number, string>();
  for (const c of await db
    .select({ id: productCategories.id, slug: productCategories.slug })
    .from(productCategories))
    slugOfCategory.set(c.id, c.slug);
  const productId = new Map<string, number>();
  let created = 0;
  let updated = 0;
  for (const [index, p] of launch.products.entries()) {
    const gallery: number[] = [];
    for (const file of p.images) gallery.push(await upload(file, p.title));
    const featureIds: (number | null)[] = [];
    for (const f of p.features ?? [])
      featureIds.push(f.image ? await upload(f.image, f.alt ?? p.title) : null);
    // Descriptive alt text for SEO and screen readers (the upload only knows the product name).
    const alts: [number, string][] = [
      ...gallery.map((id, n): [number, string] => [
        id,
        n === 0 ? p.title : n === 1 ? `${p.title} in use in a commercial kitchen` : p.title,
      ]),
      ...featureIds.flatMap((id, n): [number, string][] =>
        id ? [[id, p.features?.[n]?.alt ?? p.title]] : [],
      ),
    ];
    for (const [id, alt] of alts)
      await db.update(media).set({ altText: alt }).where(eq(media.id, id));
    const catId = categoryId.get(p.category);
    if (!catId) throw new Error(`${p.sku}: unknown category ${p.category}`);
    const values = {
      title: p.title,
      slug: p.slug,
      categoryId: catId,
      ...launchTemplateValues(p, featureIds),
      imageIds: gallery,
      sortOrder: index,
    };
    const [row] = await db
      .select({ id: products.id, slug: products.slug, categoryId: products.categoryId })
      .from(products)
      .where(eq(products.sku, p.sku));
    if (row) {
      await db.transaction(async (tx) => {
        await tx
          .update(products)
          .set({
            ...values,
            ...(publish ? { status: "published" as const, publishedAt: now } : {}),
          })
          .where(eq(products.id, row.id));
        const from = `/products/${slugOfCategory.get(row.categoryId)}/${row.slug}`;
        const to = `/products/${p.category}/${p.slug}`;
        if (from !== to) await addSlugRedirect(tx, from, to);
      });
      productId.set(p.sku, row.id);
      updated++;
    } else {
      const [made] = await db
        .insert(products)
        .values({
          ...values,
          sku: p.sku,
          priceDisplay: "on_request",
          availability: "in_stock",
          featured: true,
          status: publish ? "published" : "draft",
          publishedAt: publish ? now : null,
        })
        .$returningId();
      productId.set(p.sku, made.id);
      created++;
    }
    console.log(
      `${p.sku} ${p.title}: ${gallery.length} images, ${featureIds.filter(Boolean).length}/${featureIds.length} tiles`,
    );
  }

  // Old public URLs from before the SEO rewrite (category and slug as in the earlier launch file).
  for (const p of launch.products) {
    if (!p.oldSlug || !p.oldCategory) continue;
    const from = `/products/${p.oldCategory}/${p.oldSlug}`;
    const to = `/products/${p.category}/${p.slug}`;
    if (from !== to) await addSlugRedirect(db, from, to);
  }

  // Related products: the others in the same category.
  for (const p of launch.products) {
    const related = launch.products
      .filter((o) => o.category === p.category && o.sku !== p.sku)
      .map((o) => productId.get(o.sku)!);
    await db
      .update(products)
      .set({ relatedProductIds: related })
      .where(eq(products.id, productId.get(p.sku)!));
  }

  console.log(
    `Categories: ${launch.categories.length}. Products: ${updated} updated, ${created} created${publish ? ", all published" : " as drafts"}. Restart the server to clear the "${CACHE_TAGS.products}" cache.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
