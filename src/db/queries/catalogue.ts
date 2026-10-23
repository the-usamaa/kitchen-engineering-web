import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  like,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";

import type { Availability, ContentStatus } from "@/config/constants";
import { db } from "@/db/client";
import { productCategories, productExtraCategories, products } from "@/db/schema";
import { addSlugRedirect, markPathGone } from "./redirects";

export type Category = typeof productCategories.$inferSelect;
export type Product = typeof products.$inferSelect;
type Redirect = { from: string; to: string };

const primaryCategory = alias(productCategories, "primary_category");

// ---------------------------------------------------------------- categories

/** All live categories in tree order (parents, each followed by its children). */
export async function listCategoryTree() {
  const rows = await db
    .select({
      id: productCategories.id,
      name: productCategories.name,
      slug: productCategories.slug,
      status: productCategories.status,
      parentId: productCategories.parentId,
      sortOrder: productCategories.sortOrder,
      updatedAt: productCategories.updatedAt,
      // Table names are written out: Drizzle leaves columns unqualified in single-table
      // queries, which made this correlated subquery compare products with themselves.
      productCount: sql<number>`(
        select count(*) from products p
        where p.category_id = product_categories.id and p.deleted_at is null
      )`,
    })
    .from(productCategories)
    .where(isNull(productCategories.deletedAt))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));

  const children = new Map<number, typeof rows>();
  for (const row of rows) {
    if (row.parentId !== null)
      children.set(row.parentId, [...(children.get(row.parentId) ?? []), row]);
  }
  return rows
    .filter((row) => row.parentId === null)
    .flatMap((parent) => [
      { ...parent, depth: 0 },
      ...(children.get(parent.id) ?? []).map((c) => ({ ...c, depth: 1 })),
    ]);
}

export async function getCategory(id: number): Promise<Category | undefined> {
  return db.query.productCategories.findFirst({
    where: and(eq(productCategories.id, id), isNull(productCategories.deletedAt)),
  });
}

export async function listTopLevelCategories(exceptId: number | null) {
  const conditions = [isNull(productCategories.deletedAt), isNull(productCategories.parentId)];
  if (exceptId !== null) conditions.push(ne(productCategories.id, exceptId));
  return db
    .select({
      id: productCategories.id,
      name: productCategories.name,
      slug: productCategories.slug,
    })
    .from(productCategories)
    .where(and(...conditions))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));
}

export async function countCategoryDependants(id: number) {
  const [[{ subcategories }], [{ primaryProducts }]] = await Promise.all([
    db
      .select({ subcategories: count() })
      .from(productCategories)
      .where(and(eq(productCategories.parentId, id), isNull(productCategories.deletedAt))),
    db
      .select({ primaryProducts: count() })
      .from(products)
      .where(and(eq(products.categoryId, id), isNull(products.deletedAt))),
  ]);
  return { subcategories, primaryProducts };
}

export async function findCategorySlugConflict(slug: string, exceptId: number | null) {
  const row = await db.query.productCategories.findFirst({
    columns: { id: true, deletedAt: true },
    where:
      exceptId === null
        ? eq(productCategories.slug, slug)
        : and(eq(productCategories.slug, slug), ne(productCategories.id, exceptId)),
  });
  if (!row) return null;
  return row.deletedAt ? ("deleted" as const) : ("live" as const);
}

export async function createCategory(input: { name: string; slug: string; authorId: number }) {
  const [row] = await db
    .insert(productCategories)
    .values({ ...input, status: "draft" })
    .$returningId();
  return row.id;
}

export async function updateCategory(
  id: number,
  values: Partial<typeof productCategories.$inferInsert>,
  redirects: Redirect[],
) {
  await db.transaction(async (tx) => {
    await tx.update(productCategories).set(values).where(eq(productCategories.id, id));
    for (const r of redirects) await addSlugRedirect(tx, r.from, r.to);
  });
}

/**
 * Soft delete; products that only listed it as an extra category simply lose that link.
 * `gonePath` (its URL, if it was ever published) answers 410 from now on.
 */
export async function softDeleteCategory(id: number, gonePath: string | null) {
  await db.transaction(async (tx) => {
    await tx
      .update(productCategories)
      .set({ deletedAt: new Date(), status: "archived" })
      .where(eq(productCategories.id, id));
    await tx.delete(productExtraCategories).where(eq(productExtraCategories.categoryId, id));
    if (gonePath) await markPathGone(tx, gonePath);
  });
}

export async function countPublishedProductsInCategory(id: number) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(products)
    .where(
      and(
        eq(products.categoryId, id),
        eq(products.status, "published"),
        isNull(products.deletedAt),
      ),
    );
  return n;
}

/** Slugs of products whose primary category is `id` (for URL redirects). */
export async function listProductSlugsInCategory(id: number) {
  return db
    .select({ slug: products.slug, publishedAt: products.publishedAt })
    .from(products)
    .where(and(eq(products.categoryId, id), isNull(products.deletedAt)));
}

// ---------------------------------------------------------------- products

export const PRODUCTS_PAGE_SIZE = 25;

export async function listProducts(filters: {
  q?: string;
  categoryId?: number;
  status?: ContentStatus;
  availability?: Availability;
  featured?: boolean;
  page?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [isNull(products.deletedAt)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(like(products.title, term), like(products.sku, term), like(products.brand, term))!,
    );
  }
  if (filters.categoryId) {
    conditions.push(
      or(
        eq(products.categoryId, filters.categoryId),
        sql`exists (select 1 from ${productExtraCategories} pec
                    where pec.product_id = ${products.id} and pec.category_id = ${filters.categoryId})`,
      )!,
    );
  }
  if (filters.status) conditions.push(eq(products.status, filters.status));
  if (filters.availability) conditions.push(eq(products.availability, filters.availability));
  if (filters.featured) conditions.push(eq(products.featured, true));
  const where = and(...conditions);

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        sku: products.sku,
        status: products.status,
        availability: products.availability,
        featured: products.featured,
        priceDisplay: products.priceDisplay,
        priceMin: products.priceMin,
        priceMax: products.priceMax,
        updatedAt: products.updatedAt,
        categoryName: primaryCategory.name,
        categorySlug: primaryCategory.slug,
      })
      .from(products)
      .leftJoin(primaryCategory, eq(products.categoryId, primaryCategory.id))
      .where(where)
      .orderBy(desc(products.featured), asc(products.sortOrder), desc(products.updatedAt))
      .limit(PRODUCTS_PAGE_SIZE)
      .offset((page - 1) * PRODUCTS_PAGE_SIZE),
    db.select({ total: count() }).from(products).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE)) };
}

export async function getProduct(id: number) {
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, id), isNull(products.deletedAt)),
  });
  if (!product) return undefined;
  const extra = await db
    .select({ categoryId: productExtraCategories.categoryId })
    .from(productExtraCategories)
    .where(eq(productExtraCategories.productId, id));
  return { ...product, extraCategoryIds: extra.map((e) => e.categoryId) };
}

export async function findProductSlugConflict(slug: string, exceptId: number | null) {
  const row = await db.query.products.findFirst({
    columns: { id: true, deletedAt: true },
    where:
      exceptId === null
        ? eq(products.slug, slug)
        : and(eq(products.slug, slug), ne(products.id, exceptId)),
  });
  if (!row) return null;
  return row.deletedAt ? ("deleted" as const) : ("live" as const);
}

export async function isSkuTaken(sku: string, exceptId: number): Promise<boolean> {
  const row = await db.query.products.findFirst({
    columns: { id: true },
    where: and(eq(products.sku, sku), ne(products.id, exceptId)),
  });
  return Boolean(row);
}

/** New products need a category; the first live category is a placeholder to change. */
export async function createProduct(input: { title: string; slug: string; authorId: number }) {
  const first = await db.query.productCategories.findFirst({
    columns: { id: true },
    where: isNull(productCategories.deletedAt),
    orderBy: [asc(productCategories.sortOrder)],
  });
  if (!first) return null;
  const [row] = await db
    .insert(products)
    .values({ ...input, categoryId: first.id, status: "draft" })
    .$returningId();
  return row.id;
}

export async function updateProduct(
  id: number,
  values: Partial<typeof products.$inferInsert>,
  extraCategoryIds: number[],
  redirects: Redirect[],
) {
  await db.transaction(async (tx) => {
    await tx.update(products).set(values).where(eq(products.id, id));
    await tx.delete(productExtraCategories).where(eq(productExtraCategories.productId, id));
    if (extraCategoryIds.length) {
      await tx
        .insert(productExtraCategories)
        .values(extraCategoryIds.map((categoryId) => ({ productId: id, categoryId })));
    }
    for (const r of redirects) await addSlugRedirect(tx, r.from, r.to);
  });
}

/**
 * Soft delete; the SKU is released so it can be reused by a replacement product.
 * `gonePath` (its URL, if it was ever published) answers 410 from now on.
 */
export async function softDeleteProduct(id: number, gonePath: string | null) {
  await db.transaction(async (tx) => {
    await tx
      .update(products)
      .set({ deletedAt: new Date(), status: "archived", sku: null, featured: false })
      .where(eq(products.id, id));
    if (gonePath) await markPathGone(tx, gonePath);
  });
}

export async function categoriesByIds(ids: number[]) {
  if (!ids.length) return [];
  return db
    .select({
      id: productCategories.id,
      slug: productCategories.slug,
      status: productCategories.status,
    })
    .from(productCategories)
    .where(and(inArray(productCategories.id, ids), isNull(productCategories.deletedAt)));
}
