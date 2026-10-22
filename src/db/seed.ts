/**
 * Seeds a fresh database with realistic sample content.
 * Run: npm run db:seed (or npm run db:reset for a clean local DB).
 *
 * Refuses to run against a non-local database unless --allow-remote is passed, and
 * refuses to run twice. The admin user is created separately (Phase 3, docs/04).
 */
import { createHash } from "node:crypto";

import { count, eq } from "drizzle-orm";
import sharp from "sharp";

import { env } from "@/config/env";
import { CODED_PAGE_KEYS } from "@/config/constants";
import { pageFieldSchemas } from "@/config/page-fields";
import { sectionsSchema } from "@/lib/validation/blocks";
import { productPricingSchema, specificationsSchema } from "@/lib/validation/catalogue";
import { metricsSchema } from "@/lib/validation/case-study";
import { uploadMedia } from "@/lib/media/service";
import { settingsSchemas, SETTINGS_KEYS } from "@/lib/validation/settings";
import { closeDb, db } from "./client";
import {
  auditLog,
  caseStudies,
  enquiries,
  leadEvents,
  pages,
  productCategories,
  productExtraCategories,
  products,
  redirects,
  settings,
} from "./schema";
import { seedCaseStudies } from "./seed-data/case-studies";
import { seedCategories, seedProducts } from "./seed-data/catalogue";
import { seedCodedPages, seedGenericPages } from "./seed-data/pages";
import { seedSettings } from "./seed-data/settings";
import { isLocalDatabaseUrl } from "./url";

const sampleIpHash = (seed: string) => createHash("sha256").update(`sample:${seed}`).digest("hex");

const PALETTE = ["#1f4fd1", "#0f766e", "#b45309", "#7c3aed", "#be123c", "#334155", "#15803d"];

/**
 * A labelled placeholder photo, pushed through the real upload pipeline (re-encode,
 * WebP variants, storage), so the media library has working previews in development.
 */
async function createPlaceholderImage(name: string, label: string, index: number): Promise<number> {
  const escaped = label.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const overlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
      <text x="800" y="580" font-family="Helvetica, Arial, sans-serif" font-size="64" fill="#ffffff" text-anchor="middle">${escaped}</text>
      <text x="800" y="680" font-family="Helvetica, Arial, sans-serif" font-size="36" fill="#ffffffaa" text-anchor="middle">Placeholder image</text>
    </svg>`,
  );
  const jpeg = await sharp({
    create: { width: 1600, height: 1200, channels: 3, background: PALETTE[index % PALETTE.length] },
  })
    .composite([{ input: overlay }])
    .jpeg({ quality: 80 })
    .toBuffer();
  const row = await uploadMedia(jpeg, `${name}.jpg`, null, label);
  return row.id;
}

function validateSeedData() {
  for (const key of SETTINGS_KEYS) settingsSchemas[key].parse(seedSettings[key]);
  for (const key of CODED_PAGE_KEYS) pageFieldSchemas[key].parse(seedCodedPages[key].fields);
  for (const page of seedGenericPages) sectionsSchema.parse(page.sections);
  for (const product of seedProducts) {
    specificationsSchema.parse(product.specifications);
    productPricingSchema.parse({ ...product, currency: "PKR" });
  }
  for (const study of seedCaseStudies) metricsSchema.parse(study.metrics);
}

async function seed() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to seed a remote database without --allow-remote.");
  }

  const [{ value: existingPages }] = await db.select({ value: count() }).from(pages);
  if (existingPages > 0) {
    throw new Error("Database already has content. Use `npm run db:reset` for a fresh local DB.");
  }

  validateSeedData();
  const now = new Date();
  const published = { status: "published" as const, publishedAt: now };

  // Images are created before the transaction: uploads write through their own connection.
  console.log("Generating placeholder images…");
  const categoryImages = new Map<string, number>();
  for (const [i, category] of seedCategories.entries()) {
    categoryImages.set(
      category.slug,
      await createPlaceholderImage(`category-${category.slug}`, category.name, i),
    );
  }
  const productImages = new Map<string, number>();
  for (const [i, product] of seedProducts.entries()) {
    productImages.set(
      product.slug,
      await createPlaceholderImage(`product-${product.slug}`, product.title, i),
    );
  }
  const caseStudyImages = new Map<string, number>();
  for (const [i, study] of seedCaseStudies.entries()) {
    caseStudyImages.set(
      study.slug,
      await createPlaceholderImage(`case-study-${study.slug}`, study.title, i),
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .insert(settings)
      .values(SETTINGS_KEYS.map((key) => ({ key, value: seedSettings[key] })));

    for (const key of CODED_PAGE_KEYS) {
      const page = seedCodedPages[key];
      await tx.insert(pages).values({
        kind: "coded",
        key,
        title: page.title,
        slug: page.slug,
        fields: page.fields,
        seoDescription: page.seoDescription,
        ...published,
      });
    }

    for (const page of seedGenericPages) {
      await tx.insert(pages).values({ kind: "generic", ...page, ...published });
    }

    const categoryIds = new Map<string, number>();
    for (const [index, category] of seedCategories.entries()) {
      const imageId = categoryImages.get(category.slug)!;
      const [row] = await tx
        .insert(productCategories)
        .values({ ...category, imageId, sortOrder: index, ...published })
        .$returningId();
      categoryIds.set(category.slug, row.id);
    }

    const categoryId = (slug: string) => {
      const id = categoryIds.get(slug);
      if (!id) throw new Error(`Unknown seed category: ${slug}`);
      return id;
    };

    const productIds = new Map<string, number>();
    for (const [index, product] of seedProducts.entries()) {
      const imageId = productImages.get(product.slug)!;
      const { category, extraCategories = [], featured = false, ...fields } = product;
      const [row] = await tx
        .insert(products)
        .values({
          ...fields,
          categoryId: categoryId(category),
          imageIds: [imageId],
          featured,
          sortOrder: index,
          ...published,
        })
        .$returningId();
      productIds.set(product.slug, row.id);

      if (extraCategories.length > 0) {
        await tx
          .insert(productExtraCategories)
          .values(
            extraCategories.map((slug) => ({ productId: row.id, categoryId: categoryId(slug) })),
          );
      }
    }

    // Related products: the others in the same primary category.
    for (const product of seedProducts) {
      const related = seedProducts
        .filter((other) => other.category === product.category && other.slug !== product.slug)
        .map((other) => productIds.get(other.slug)!);
      await tx
        .update(products)
        .set({ relatedProductIds: related })
        .where(eq(products.slug, product.slug));
    }

    for (const [index, study] of seedCaseStudies.entries()) {
      const featuredImageId = caseStudyImages.get(study.slug)!;
      await tx.insert(caseStudies).values({
        ...study,
        projectDate: new Date(study.projectDate),
        featuredImageId,
        sortOrder: index,
        ...published,
      });
    }

    const espresso = productIds.get("two-group-espresso-machine");
    const deckOven = productIds.get("two-deck-four-tray-gas-oven");
    const site = env.NEXT_PUBLIC_SITE_URL;

    await tx.insert(enquiries).values([
      {
        type: "product",
        name: "Ayesha Khan",
        email: "ayesha@example.com",
        phone: "+92 300 0000001",
        company: "Sample Café",
        city: "Karachi",
        message: "Please share a quote for two espresso machines and installation in Clifton.",
        productId: espresso,
        sourcePage: `${site}/products/coffee-machines/two-group-espresso-machine`,
        utmSource: "google",
        utmMedium: "organic",
        ipHash: sampleIpHash("1"),
      },
      {
        type: "b2b",
        name: "Bilal Ahmed",
        email: "bilal@example.com",
        phone: "+92 300 0000002",
        company: "Sample Restaurant Group",
        city: "Lahore",
        message: "We are opening a 120-seat restaurant and need a full kitchen design and fit-out.",
        sourcePage: `${site}/b2b`,
        status: "read",
        ipHash: sampleIpHash("2"),
      },
      {
        type: "general",
        name: "Sara Malik",
        email: "sara@example.com",
        city: "Islamabad",
        message: "Do you deliver deck ovens to Islamabad, and what is the lead time?",
        productId: deckOven,
        sourcePage: `${site}/faqs`,
        status: "replied",
        ipHash: sampleIpHash("3"),
      },
    ]);

    await tx.insert(leadEvents).values([
      {
        type: "whatsapp_click",
        productId: espresso,
        sourcePage: `${site}/products/coffee-machines/two-group-espresso-machine`,
        referrer: "https://www.google.com/",
        ipHash: sampleIpHash("4"),
      },
      {
        type: "whatsapp_click",
        productId: productIds.get("three-bowl-slush-machine"),
        sourcePage: `${site}/products/slush-machines/three-bowl-slush-machine`,
        utmSource: "facebook",
        utmMedium: "paid_social",
        utmCampaign: "summer-slush",
        ipHash: sampleIpHash("5"),
      },
      { type: "phone_click", sourcePage: `${site}/contact`, ipHash: sampleIpHash("6") },
    ]);

    await tx.insert(redirects).values({ fromPath: "/shop", toPath: "/products", statusCode: 301 });

    await tx.insert(auditLog).values({
      action: "create",
      entity: "seed",
      diff: { note: "Initial sample content" },
    });
  });

  const summary = {
    categories: seedCategories.length,
    products: seedProducts.length,
    caseStudies: seedCaseStudies.length,
    pages: CODED_PAGE_KEYS.length + seedGenericPages.length,
    settings: SETTINGS_KEYS.length,
  };
  console.log("Seed complete:", summary);
}

seed()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(closeDb);
