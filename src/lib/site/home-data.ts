import "server-only";

import {
  listFeaturedProducts,
  listPublicCategories,
  type ProductCard,
  type PublicCategory,
} from "@/db/queries/public/catalogue";
import { listLatestCaseStudies, type CaseStudyCard } from "@/db/queries/public/case-studies";
import { listPublicTestimonials, type PublicTestimonial } from "@/db/queries/public/testimonials";
import { getPublicMedia, type PublicMedia } from "@/db/queries/public/media";
import { getPublicSettings, type PublicSettings } from "@/db/queries/public/settings";

export const HOME_LIMITS = { categories: 6, products: 8, projects: 5 } as const;

export type HomeData = {
  categories: PublicCategory[];
  products: ProductCard[];
  projects: CaseStudyCard[];
  testimonials: PublicTestimonial[];
  media: Record<number, PublicMedia>;
  settings: PublicSettings;
};

/** Featured case studies first, then the latest ones not already picked, up to `limit`. */
export function pickProjects(
  featured: CaseStudyCard[],
  latest: CaseStudyCard[],
  limit: number,
): CaseStudyCard[] {
  const seen = new Set<number>();
  const picked: CaseStudyCard[] = [];
  for (const card of [...featured, ...latest]) {
    if (picked.length >= limit) break;
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    picked.push(card);
  }
  return picked;
}

/** Everything the coded homepage reads, in one round of parallel queries. */
export async function getHomeData(): Promise<HomeData> {
  const [allCategories, products, featured, latest, settings, testimonials] = await Promise.all([
    listPublicCategories(),
    listFeaturedProducts(HOME_LIMITS.products),
    listLatestCaseStudies(HOME_LIMITS.projects, "featured"),
    listLatestCaseStudies(HOME_LIMITS.projects, "latest"),
    getPublicSettings(),
    listPublicTestimonials(),
  ]);
  const categories = allCategories
    .filter((c) => c.parentId === null)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, HOME_LIMITS.categories);
  const projects = pickProjects(featured, latest, HOME_LIMITS.projects);
  const media = await getPublicMedia([
    ...categories.map((c) => c.imageId),
    ...products.flatMap((p) => [p.imageId, p.hoverImageId]),
    ...projects.map((p) => p.featuredImageId),
    ...testimonials.map((t) => t.imageId),
    settings.general.logoDarkId,
    settings.general.logoLightId,
  ]);
  return { categories, products, projects, testimonials, media, settings };
}
