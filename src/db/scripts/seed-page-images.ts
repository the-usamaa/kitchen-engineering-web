/**
 * Puts each coded page's hero picture into the media library and sets it as the page's
 * featured image, plus a 1200×630 share image (og:image), with alt text. Pages that already
 * have either image are left alone, so dashboard choices stay.
 *
 *   npm run db:page-images              local database
 *   npm run db:page-images -- --allow-remote
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";
import sharp from "sharp";

import type { CodedPageKey } from "@/config/constants";
import { env } from "@/config/env";
import { uploadMedia } from "@/lib/media/service";
import { closeDb, db } from "../client";
import { pages } from "../schema";
import { isLocalDatabaseUrl } from "../url";

const IMAGES: Partial<Record<CodedPageKey, { file: string; alt: string }>> = {
  home: {
    file: "public/home/rebrand-2.jpg",
    alt: "The Kitchen Engineering ke logo in glass and red light with a red cloth lifting away from it",
  },
  about: {
    file: "public/site/about-team.jpg",
    alt: "Three Kitchen Engineering team members in red hard hats in a finished commercial kitchen",
  },
  services: {
    file: "public/site/services-hero.jpg",
    alt: "A clean commercial kitchen with stainless steel work tables and an exhaust hood",
  },
  b2b: {
    file: "public/site/b2b-hero.jpg",
    alt: "A commercial kitchen being set up in Karachi",
  },
  "service-design": {
    file: "public/site/service-design.jpg",
    alt: "A kitchen designer and a restaurant owner reviewing a 3D kitchen layout on a tablet",
  },
  "service-fabrication": {
    file: "public/site/service-fabrication.jpg",
    alt: "A fabricator welding a stainless steel kitchen table with sparks flying",
  },
  "service-ventilation": {
    file: "public/site/service-ventilation.jpg",
    alt: "Two installers fitting a stainless steel exhaust hood in a commercial kitchen",
  },
  "service-cold-rooms": {
    file: "public/site/service-cold-rooms.jpg",
    alt: "A chef carrying a crate of vegetables out of a walk-in cold room",
  },
  "service-pos": {
    file: "public/site/service-pos.jpg",
    alt: "A cashier taking an order on a touchscreen POS terminal at a restaurant counter",
  },
  "service-ducting": {
    file: "public/site/service-ducting.jpg",
    alt: "A technician fitting galvanised exhaust ducting above a kitchen hood",
  },
  "service-maintenance": {
    file: "public/site/service-maintenance.jpg",
    alt: "A technician servicing a commercial combi oven in a clean kitchen",
  },
  contact: {
    file: "public/site/contact-hero.jpg",
    alt: "The Kitchen Engineering neon sign glowing over the workshop door at night",
  },
  faqs: {
    file: "public/site/faq-hero.jpg",
    alt: "A blue gas burner flame glowing against a dark background",
  },
};

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  for (const [key, img] of Object.entries(IMAGES) as [
    CodedPageKey,
    { file: string; alt: string },
  ][]) {
    const [row] = await db.select().from(pages).where(eq(pages.key, key));
    if (!row) {
      console.log(`${key}: no page row, skipped`);
      continue;
    }
    const source = await readFile(path.join(process.cwd(), img.file));
    const set: { featuredImageId?: number; ogImageId?: number } = {};
    if (!row.featuredImageId) {
      set.featuredImageId = (await uploadMedia(source, `${key}-hero.jpg`, null, img.alt)).id;
    }
    if (!row.ogImageId) {
      const og = await sharp(source)
        .resize(1200, 630, { fit: "cover", position: "attention" })
        .jpeg({ quality: 85 })
        .toBuffer();
      set.ogImageId = (await uploadMedia(og, `${key}-share.jpg`, null, img.alt)).id;
    }
    if (Object.keys(set).length > 0) await db.update(pages).set(set).where(eq(pages.id, row.id));
    console.log(`${key}: ${Object.keys(set).join(", ") || "already set"}`);
  }
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(closeDb);
