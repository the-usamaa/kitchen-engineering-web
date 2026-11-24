/**
 * Seeds a fresh database with the launch content: site settings, the coded pages, 6 real
 * categories and 8 real products with their renders (content/launch/). No sample enquiries,
 * case studies or leads. Images go through the real upload pipeline into MEDIA_DIR
 * (default ./.uploads), so the media folder and the database stay in step.
 *
 *   npm run db:launch            local: recreate the database, migrate, seed
 *   npm run deploy:content       build deploy/ke-db.sql and deploy/ke-media.zip (docs/06)
 *
 * Refuses a database that already has pages. Remote databases need --allow-remote.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import { count } from "drizzle-orm";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { productPricingSchema } from "@/lib/validation/catalogue";
import { settingsSchemas, SETTINGS_KEYS } from "@/lib/validation/settings";
import { closeDb, db } from "../client";
import { pages, productCategories, products, settings } from "../schema";
import { launchImage, launchTemplateValues, loadLaunch } from "../seed-data/launch";
import { seedCodedPages } from "../seed-data/pages";
import { seedSettings } from "../seed-data/settings";
import { isLocalDatabaseUrl } from "../url";

const ROOT = process.cwd();
const launch = loadLaunch();
const image = launchImage;

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to seed a remote database without --allow-remote.");
  }
  const [{ value }] = await db.select({ value: count() }).from(pages);
  if (value > 0)
    throw new Error(
      "Database already has content (run `npm run db:launch` for a fresh local one).",
    );

  for (const key of SETTINGS_KEYS) settingsSchemas[key].parse(seedSettings[key]);
  productPricingSchema.parse({ priceDisplay: "on_request", currency: "PKR" });

  const now = new Date();
  const published = { status: "published" as const, publishedAt: now };

  // Uploads write through their own connection, so they run before the transaction.
  console.log("Uploading images…");
  const logo = await uploadMedia(
    readFileSync(path.join(ROOT, "public/brand/logo-light.png")),
    "kitchen-engineering-logo.png",
    null,
    "Kitchen Engineering",
  );
  const logoOnLight = await uploadMedia(
    readFileSync(path.join(ROOT, "public/brand/logo-dark.png")),
    "kitchen-engineering-logo-on-light.png",
    null,
    "Kitchen Engineering",
  );
  const favicon = await uploadMedia(
    readFileSync(path.join(ROOT, "src/app/icon.png")),
    "kitchen-engineering-favicon.png",
    null,
    "Kitchen Engineering favicon",
  );
  const categoryImage = new Map<string, number>();
  for (const c of launch.categories) {
    categoryImage.set(c.slug, (await uploadMedia(image(c.image), c.image, null, c.name)).id);
  }
  const productImages = new Map<string, number[]>();
  for (const p of launch.products) {
    const ids: number[] = [];
    for (const file of p.images) ids.push((await uploadMedia(image(file), file, null, p.title)).id);
    productImages.set(p.slug, ids);
  }
  const featureImages = new Map<string, (number | null)[]>();
  for (const p of launch.products) {
    const ids: (number | null)[] = [];
    for (const f of p.features ?? [])
      ids.push(
        f.image
          ? (await uploadMedia(image(f.image), path.basename(f.image), null, f.alt ?? p.title)).id
          : null,
      );
    featureImages.set(p.slug, ids);
  }

  await db.transaction(async (tx) => {
    const general = {
      ...seedSettings.general,
      logoDarkId: logo.id,
      logoLightId: logoOnLight.id,
      faviconId: favicon.id,
    };
    await tx.insert(settings).values(
      SETTINGS_KEYS.map((key) => ({
        key,
        value: key === "general" ? general : seedSettings[key],
      })),
    );
    for (const key of CODED_PAGE_KEYS) {
      await tx.insert(pages).values({ key, ...seedCodedPages[key], ...published });
    }
    const categoryIds = new Map<string, number>();
    for (const [index, c] of launch.categories.entries()) {
      const [row] = await tx
        .insert(productCategories)
        .values({
          name: c.name,
          slug: c.slug,
          description: c.description,
          seoTitle: c.seoTitle ?? null,
          seoDescription: c.seoDescription ?? null,
          focusKeyword: c.focusKeyword ?? null,
          secondaryKeywords: c.secondaryKeywords ?? null,
          imageId: categoryImage.get(c.slug)!,
          sortOrder: index,
          ...published,
        })
        .$returningId();
      categoryIds.set(c.slug, row.id);
    }
    const ids = new Map<string, number>();
    for (const [index, p] of launch.products.entries()) {
      const [row] = await tx
        .insert(products)
        .values({
          title: p.title,
          slug: p.slug,
          sku: p.sku,
          categoryId: categoryIds.get(p.category)!,
          ...launchTemplateValues(p, featureImages.get(p.slug)!),
          imageIds: productImages.get(p.slug)!,
          priceDisplay: "on_request",
          availability: "in_stock",
          featured: true,
          sortOrder: index,
          ...published,
        })
        .$returningId();
      ids.set(p.slug, row.id);
    }
    // Related products: the others in the same category.
    for (const p of launch.products) {
      const related = launch.products
        .filter((o) => o.category === p.category && o.slug !== p.slug)
        .map((o) => ids.get(o.slug)!);
      if (related.length)
        await tx.update(products).set({ relatedProductIds: related }).where(eqSlug(p.slug));
    }
  });
  console.log(
    `Launch content ready: ${launch.categories.length} categories, ${launch.products.length} products.`,
  );
}

import { eq } from "drizzle-orm";
const eqSlug = (slug: string) => eq(products.slug, slug);

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
