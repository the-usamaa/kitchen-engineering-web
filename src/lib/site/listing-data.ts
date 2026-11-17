import "server-only";

import {
  countProductsByCategory,
  listFeaturedProducts,
  listPublicCategories,
  type ProductCard,
  type PublicCategory,
} from "@/db/queries/public/catalogue";
import { getPublicMedia } from "@/db/queries/public/media";
import { listingCopy } from "@/content/listing";
import { formatPriceRange } from "@/lib/content/price";

export type ListingCard = {
  id: number;
  title: string;
  href: string;
  image: { url: string; alt: string } | null;
  hover: string | null;
  meta: string;
  badge: string | null;
  price: string | null;
  priceFrom: number | null;
  categorySlug: string;
};

export type RailTile = {
  id: number;
  name: string;
  slug: string;
  href: string;
  image: string | null;
  count: number;
};

export type RailData = {
  tiles: RailTile[];
  total: number;
  mosaic: string[];
  /** Every public category (sub-categories too) and live products per category. */
  all: PublicCategory[];
  counts: Record<number, number>;
};

/** Top-level categories with their image and product count, for the tile rails and chips. */
export async function getRailData(): Promise<RailData> {
  const [all, counts, featured] = await Promise.all([
    listPublicCategories(),
    countProductsByCategory(),
    listFeaturedProducts(4),
  ]);
  const top = all.filter((c) => c.parentId === null);
  const media = await getPublicMedia([
    ...top.map((c) => c.imageId),
    ...featured.map((p) => p.imageId),
  ]);
  const url = (id: number | null) => (id ? (media[id]?.url ?? null) : null);
  return {
    all,
    counts,
    tiles: top.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      href: c.path,
      image: url(c.imageId),
      count: counts[c.id] ?? 0,
    })),
    total: top.reduce((sum, c) => sum + (counts[c.id] ?? 0), 0),
    mosaic: featured.flatMap((p) => url(p.imageId) ?? []),
  };
}

/** Card data for a grid: media resolved, price and key figures as display strings. */
export async function toListingCards(items: ProductCard[]): Promise<ListingCard[]> {
  const media = await getPublicMedia(items.flatMap((p) => [p.imageId, p.hoverImageId]));
  return items.map((p) => {
    const main = p.imageId ? media[p.imageId] : undefined;
    const hover = p.hoverImageId ? media[p.hoverImageId] : undefined;
    const ranged = p.priceDisplay === "range" && p.priceMin != null;
    return {
      id: p.id,
      title: p.title,
      href: p.path,
      image: main ? { url: main.url, alt: main.alt || p.title } : null,
      hover: hover?.url ?? null,
      meta: p.keyFigures.join(" · "),
      badge: p.powerSource === "gas" ? listingCopy.card.gas : null,
      price: ranged ? formatPriceRange(p.priceMin, p.priceMax, p.currency) : null,
      priceFrom: ranged ? p.priceMin : null,
      categorySlug: p.category.slug,
    };
  });
}
