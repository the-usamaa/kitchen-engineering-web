import { and, asc, count, desc, eq, exists, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { BusinessType, PowerSource } from "@/config/constants";
import { db } from "@/db/client";
import { productCategories, productExtraCategories, products } from "@/db/schema";
import { categoryPath, productPath } from "@/lib/content/paths";
import { isLive, withoutPrivate } from "./live";

export const PUBLIC_PRODUCTS_PAGE_SIZE = 24;

/** Product and category reads both depend on category liveness, so they carry both tags. */
function tagCatalogue(...extra: string[]) {
  cacheLife("max");
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.categories, ...extra);
}

const category = alias(productCategories, "category");
const parentCategory = alias(productCategories, "parent_category");

/** A category is public when it and its parent (if any) are live. */
function categoryChainLive(c: typeof category, parent: typeof parentCategory): SQL {
  return and(isLive(c), or(isNull(c.parentId), isLive(parent)))!;
}

// ---------------------------------------------------------------- categories

export type PublicCategory = {
  id: number;
  name: string;
  slug: string;
  path: string;
  parentId: number | null;
  description: string | null;
  imageId: number | null;
  sortOrder: number;
  updatedAt: Date;
};

const categoryColumns = {
  id: category.id,
  name: category.name,
  slug: category.slug,
  parentId: category.parentId,
  description: category.description,
  imageId: category.imageId,
  sortOrder: category.sortOrder,
  updatedAt: category.updatedAt,
};

const withCategoryPath = <T extends { slug: string }>(row: T) => ({
  ...row,
  path: categoryPath(row.slug),
});

/** Every public category, parents first then by sort order (the catalogue index and menus). */
export async function listPublicCategories(): Promise<PublicCategory[]> {
  "use cache";
  tagCatalogue();

  const rows = await db
    .select(categoryColumns)
    .from(category)
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(categoryChainLive(category, parentCategory))
    .orderBy(asc(category.sortOrder), asc(category.name));
  return rows.map(withCategoryPath);
}

export type PublicCategoryDetail = PublicCategory &
  Omit<
    typeof productCategories.$inferSelect,
    "authorId" | "focusKeyword" | keyof PublicCategory
  > & {
    parent: PublicCategory | null;
    children: PublicCategory[];
  };

export async function getCategoryBySlug(slug: string): Promise<PublicCategoryDetail | null> {
  "use cache";
  tagCatalogue();

  const [found] = await db
    .select({ category })
    .from(category)
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(and(eq(category.slug, slug), categoryChainLive(category, parentCategory)))
    .limit(1);
  if (!found) return null;

  const row = withoutPrivate(found.category);
  const all = await listPublicCategories();
  return {
    ...withCategoryPath(row),
    parent: all.find((c) => c.id === row.parentId) ?? null,
    children: all.filter((c) => c.parentId === row.id),
  };
}

// ------------------------------------------------------------------ products

export type ProductCard = {
  id: number;
  title: string;
  slug: string;
  path: string;
  shortDescription: string | null;
  imageId: number | null;
  /** Second product image, shown on hover (an in-use shot); null when there is none. */
  hoverImageId: number | null;
  priceDisplay: (typeof products.$inferSelect)["priceDisplay"];
  priceMin: number | null;
  priceMax: number | null;
  currency: string;
  availability: (typeof products.$inferSelect)["availability"];
  featured: boolean;
  category: { name: string; slug: string };
  powerSource: PowerSource | null;
  /** Up to two "Show in hero" specs, e.g. ["2 groups", "11 L"], for the card's key-figure line. */
  keyFigures: string[];
};

const cardColumns = {
  id: products.id,
  title: products.title,
  slug: products.slug,
  shortDescription: products.shortDescription,
  imageIds: products.imageIds,
  priceDisplay: products.priceDisplay,
  priceMin: products.priceMin,
  priceMax: products.priceMax,
  currency: products.currency,
  availability: products.availability,
  featured: products.featured,
  powerSource: products.powerSource,
  specifications: products.specifications,
  categoryName: category.name,
  categorySlug: category.slug,
};

function toCard(row: CardRow): ProductCard {
  const { imageIds, categoryName, categorySlug, specifications, ...rest } = row;
  return {
    ...rest,
    keyFigures: specifications
      .filter((s) => s.highlight)
      .slice(0, 2)
      .map((s) => (s.unit ? `${s.value} ${s.unit}` : `${s.value} ${s.label.toLowerCase()}`)),
    imageId: imageIds[0] ?? null,
    hoverImageId: imageIds[1] ?? null,
    path: productPath(categorySlug, row.slug),
    category: { name: categoryName, slug: categorySlug },
  };
}

/**
 * Products are joined to their main category and its parent; `productLive()` then keeps
 * only rows where all three are live.
 */
const cardQuery = () =>
  db
    .select(cardColumns)
    .from(products)
    .innerJoin(category, eq(category.id, products.categoryId))
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId));
type CardRow = Awaited<ReturnType<typeof cardQuery>>[number];

const productLive = () => and(isLive(products), categoryChainLive(category, parentCategory))!;

const productOrder = [desc(products.featured), asc(products.sortOrder), asc(products.title)];

/** Products listed in a category, as their main category or an extra one. */
export async function listCategoryProducts(categoryId: number, page = 1) {
  "use cache";
  tagCatalogue();

  const inCategory = or(
    eq(products.categoryId, categoryId),
    exists(
      db
        .select({ one: productExtraCategories.productId })
        .from(productExtraCategories)
        .where(
          and(
            eq(productExtraCategories.productId, products.id),
            eq(productExtraCategories.categoryId, categoryId),
          ),
        ),
    ),
  );
  const where = and(productLive(), inCategory);
  const [rows, [{ total }]] = await Promise.all([
    cardQuery()
      .where(where)
      .orderBy(...productOrder)
      .limit(PUBLIC_PRODUCTS_PAGE_SIZE)
      .offset((Math.max(1, page) - 1) * PUBLIC_PRODUCTS_PAGE_SIZE),
    db
      .select({ total: count() })
      .from(products)
      .innerJoin(category, eq(category.id, products.categoryId))
      .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
      .where(where),
  ]);
  return {
    items: rows.map(toCard),
    total,
    page: Math.max(1, page),
    pageCount: Math.max(1, Math.ceil(total / PUBLIC_PRODUCTS_PAGE_SIZE)),
  };
}

export const CATALOGUE_SORTS = ["featured", "az", "category"] as const;
export type CatalogueSort = (typeof CATALOGUE_SORTS)[number];

export type CatalogueQuery = {
  /** A category and its sub-categories; omit for the whole catalogue. */
  categoryIds?: number[];
  business?: BusinessType;
  power?: PowerSource;
  sort?: CatalogueSort;
  page?: number;
};

/** The catalogue grid: live products, filtered and sorted, one page at a time. */
export async function listCatalogue(query: CatalogueQuery) {
  "use cache";
  tagCatalogue();

  const page = Math.max(1, query.page ?? 1);
  const ids = query.categoryIds ?? [];
  const inCategories = ids.length
    ? or(
        inArray(products.categoryId, ids),
        exists(
          db
            .select({ one: productExtraCategories.productId })
            .from(productExtraCategories)
            .where(
              and(
                eq(productExtraCategories.productId, products.id),
                inArray(productExtraCategories.categoryId, ids),
              ),
            ),
        ),
      )
    : undefined;
  const where = and(
    productLive(),
    inCategories,
    // JSON_CONTAINS runs on MariaDB and MySQL alike.
    query.business
      ? sql`json_contains(${products.businessTypes}, ${JSON.stringify(query.business)})`
      : undefined,
    query.power ? eq(products.powerSource, query.power) : undefined,
  );
  const order =
    query.sort === "az"
      ? [asc(products.title)]
      : query.sort === "category"
        ? [asc(category.sortOrder), asc(category.name), ...productOrder]
        : productOrder;
  const [rows, [{ total }]] = await Promise.all([
    cardQuery()
      .where(where)
      .orderBy(...order)
      .limit(PUBLIC_PRODUCTS_PAGE_SIZE)
      .offset((page - 1) * PUBLIC_PRODUCTS_PAGE_SIZE),
    db
      .select({ total: count() })
      .from(products)
      .innerJoin(category, eq(category.id, products.categoryId))
      .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
      .where(where),
  ]);
  return {
    items: rows.map(toCard),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PUBLIC_PRODUCTS_PAGE_SIZE)),
  };
}

/** Live products per main category, with each parent also counting its sub-categories. */
export async function countProductsByCategory(): Promise<Record<number, number>> {
  "use cache";
  tagCatalogue();

  const rows = await db
    .select({ id: products.categoryId, n: count() })
    .from(products)
    .innerJoin(category, eq(category.id, products.categoryId))
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(productLive())
    .groupBy(products.categoryId);
  const all = await listPublicCategories();
  const counts: Record<number, number> = {};
  for (const { id, n } of rows) {
    counts[id] = (counts[id] ?? 0) + n;
    const parent = all.find((c) => c.id === id)?.parentId;
    if (parent) counts[parent] = (counts[parent] ?? 0) + n;
  }
  return counts;
}

export async function listFeaturedProducts(limit: number): Promise<ProductCard[]> {
  "use cache";
  tagCatalogue();

  const rows = await cardQuery()
    .where(and(productLive(), eq(products.featured, true)))
    .orderBy(...productOrder)
    .limit(limit);
  return rows.map(toCard);
}

/**
 * Cards for hand-picked ids (related products, product_list blocks), in the given order.
 * Ids of products that are deleted, unpublished or in a hidden category are dropped.
 */
export async function listProductCards(ids: number[]): Promise<ProductCard[]> {
  if (ids.length === 0) return [];
  return loadProductCards(ids);
}

async function loadProductCards(ids: number[]): Promise<ProductCard[]> {
  "use cache";
  tagCatalogue();

  const rows = await cardQuery().where(and(productLive(), inArray(products.id, ids)));
  const byId = new Map(rows.map((row) => [row.id, toCard(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export type PublicProduct = Omit<typeof products.$inferSelect, "authorId" | "focusKeyword"> & {
  path: string;
  category: { id: number; name: string; slug: string; path: string };
  extraCategories: PublicCategory[];
  related: ProductCard[];
};

/**
 * A product by slug. Its canonical URL uses the main category; the route redirects to
 * `path` when it was reached under another category slug.
 */
export async function getProductBySlug(slug: string): Promise<PublicProduct | null> {
  "use cache";
  tagCatalogue(CACHE_TAGS.product(slug));

  const [found] = await db
    .select({
      product: products,
      category: { id: category.id, name: category.name, slug: category.slug },
    })
    .from(products)
    .innerJoin(category, eq(category.id, products.categoryId))
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(and(eq(products.slug, slug), productLive()))
    .limit(1);
  if (!found) return null;

  const product = withoutPrivate(found.product);
  const [extra, related, all] = await Promise.all([
    db
      .select({ categoryId: productExtraCategories.categoryId })
      .from(productExtraCategories)
      .where(eq(productExtraCategories.productId, product.id)),
    listProductCards(product.relatedProductIds.filter((id) => id !== product.id)),
    listPublicCategories(),
  ]);
  const extraIds = new Set(extra.map((e) => e.categoryId));
  return {
    ...product,
    path: productPath(found.category.slug, product.slug),
    category: { ...found.category, path: categoryPath(found.category.slug) },
    extraCategories: all.filter((c) => extraIds.has(c.id) && c.id !== found.category.id),
    related,
  };
}
