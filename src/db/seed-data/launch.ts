import { readFileSync } from "node:fs";
import path from "node:path";

import type { BusinessType, PowerSource } from "@/config/constants";
import type { Specification } from "@/lib/validation/catalogue";
import { specificationsSchema } from "@/lib/validation/catalogue";

/** content/launch/catalogue.json: the launch categories and products (docs/06, "Launch content"). */
export type LaunchProduct = {
  sku: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  images: string[];
  alt: string;
  overviewHeading?: string;
  overviewIntro?: string;
  /** Tiles in order; `image` is relative to content/launch/images. */
  features?: { title: string; text: string; image?: string; alt?: string }[];
  specifications?: Specification[];
  dimensions?: { width?: number; depth?: number; height?: number; weight?: number };
  /** Sanitized-on-save rich text for "More about this machine". */
  description?: string;
  seoDescription?: string;
  seoTitle?: string;
  focusKeyword?: string;
  /** Comma-separated supporting keywords (editors only). */
  secondaryKeywords?: string;
  /** Slug and category the product had before the SEO rewrite; used to add a 301. */
  oldSlug?: string;
  oldCategory?: string;
  businessTypes?: BusinessType[];
  powerSource?: PowerSource;
};

export type Launch = {
  categories: {
    slug: string;
    name: string;
    description: string;
    image: string;
    seoTitle?: string;
    seoDescription?: string;
    focusKeyword?: string;
    secondaryKeywords?: string;
    oldSlug?: string;
  }[];
  products: LaunchProduct[];
};

const ROOT = process.cwd();
export const LAUNCH_IMAGES = path.join(ROOT, "content/launch/images");

export function loadLaunch(): Launch {
  const launch = JSON.parse(
    readFileSync(path.join(ROOT, "content/launch/catalogue.json"), "utf8"),
  ) as Launch;
  for (const p of launch.products) specificationsSchema.parse(p.specifications ?? []);
  return launch;
}

export const launchImage = (file: string) => readFileSync(path.join(LAUNCH_IMAGES, file));

/**
 * The product-template columns for a launch product. `featureImageIds` follows
 * `product.features` order (null where an image is missing).
 */
export function launchTemplateValues(p: LaunchProduct, featureImageIds: (number | null)[]) {
  return {
    shortDescription: p.shortDescription,
    description: p.description ?? `<p>${p.shortDescription}</p>`,
    overviewHeading: p.overviewHeading ?? null,
    overviewIntro: p.overviewIntro ?? null,
    features: (p.features ?? []).map((f, n) => ({
      title: f.title,
      text: f.text,
      imageId: featureImageIds[n] ?? null,
    })),
    specifications: p.specifications ?? [],
    widthMm: p.dimensions?.width ?? null,
    depthMm: p.dimensions?.depth ?? null,
    heightMm: p.dimensions?.height ?? null,
    weightKg: p.dimensions?.weight ?? null,
    seoTitle: p.seoTitle ?? null,
    seoDescription: p.seoDescription ?? null,
    focusKeyword: p.focusKeyword ?? null,
    secondaryKeywords: p.secondaryKeywords ?? null,
    businessTypes: p.businessTypes ?? [],
    powerSource: p.powerSource ?? null,
  };
}
