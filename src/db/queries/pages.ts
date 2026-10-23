import { and, count, desc, eq, isNull, like, ne, or, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";

import type { ContentStatus, PageKind } from "@/config/constants";
import { db } from "@/db/client";
import { caseStudies, pages, productCategories, products } from "@/db/schema";
import { addSlugRedirect, markPathGone } from "./redirects";

export type Page = typeof pages.$inferSelect;

export const PAGES_PAGE_SIZE = 25;

const parentPages = alias(pages, "parent_pages");

export async function listPages(filters: {
  q?: string;
  kind?: PageKind;
  status?: ContentStatus;
  page?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [isNull(pages.deletedAt)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(or(like(pages.title, term), like(pages.slug, term))!);
  }
  if (filters.kind) conditions.push(eq(pages.kind, filters.kind));
  if (filters.status) conditions.push(eq(pages.status, filters.status));
  const where = and(...conditions);

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: pages.id,
        kind: pages.kind,
        key: pages.key,
        title: pages.title,
        slug: pages.slug,
        status: pages.status,
        updatedAt: pages.updatedAt,
        parentSlug: parentPages.slug,
      })
      .from(pages)
      .leftJoin(parentPages, eq(pages.parentId, parentPages.id))
      .where(where)
      // Coded pages first (fixed order of the site), then generic pages by recency.
      .orderBy(desc(eq(pages.kind, "coded")), desc(pages.updatedAt))
      .limit(PAGES_PAGE_SIZE)
      .offset((page - 1) * PAGES_PAGE_SIZE),
    db.select({ total: count() }).from(pages).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGES_PAGE_SIZE)) };
}

export async function getPage(id: number): Promise<Page | undefined> {
  return db.query.pages.findFirst({ where: and(eq(pages.id, id), isNull(pages.deletedAt)) });
}

/**
 * Whether another page (including soft-deleted ones, which keep their slug so the
 * URL can answer 410) already has this slug.
 */
export async function findSlugConflict(
  slug: string,
  exceptId: number | null,
): Promise<"live" | "deleted" | null> {
  const row = await db.query.pages.findFirst({
    columns: { id: true, deletedAt: true },
    where:
      exceptId === null ? eq(pages.slug, slug) : and(eq(pages.slug, slug), ne(pages.id, exceptId)),
  });
  if (!row) return null;
  return row.deletedAt ? "deleted" : "live";
}

export async function isPageSlugTaken(slug: string, exceptId: number): Promise<boolean> {
  return (await findSlugConflict(slug, exceptId)) !== null;
}

/**
 * Titles (SEO override or plain title) of every other live record, for the duplicate
 * title warning. Raw titles are returned; the caller applies the title template.
 */
export async function listOtherTitles(except: {
  entity: "page" | "caseStudy" | "product" | "category";
  id: number;
}) {
  const skip = (entity: typeof except.entity) => (except.entity === entity ? except.id : -1);
  const [pageRows, caseRows, productRows, categoryRows] = await Promise.all([
    db
      .select({ title: pages.title, seoTitle: pages.seoTitle })
      .from(pages)
      .where(and(isNull(pages.deletedAt), ne(pages.id, skip("page")))),
    db
      .select({ title: caseStudies.title, seoTitle: caseStudies.seoTitle })
      .from(caseStudies)
      .where(and(isNull(caseStudies.deletedAt), ne(caseStudies.id, skip("caseStudy")))),
    db
      .select({ title: products.title, seoTitle: products.seoTitle })
      .from(products)
      .where(and(isNull(products.deletedAt), ne(products.id, skip("product")))),
    db
      .select({ title: productCategories.name, seoTitle: productCategories.seoTitle })
      .from(productCategories)
      .where(and(isNull(productCategories.deletedAt), ne(productCategories.id, skip("category")))),
  ]);
  return [...pageRows, ...caseRows, ...productRows, ...categoryRows];
}

export type CodedPageUpdate = {
  title: string;
  slug: string;
  status: ContentStatus;
  publishedAt: Date | null;
  scheduledFor: Date | null;
  fields: Record<string, unknown>;
  seo: {
    seoTitle: string | null;
    seoDescription: string | null;
    canonicalUrl: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    ogImageId: number | null;
    robotsIndex: boolean;
    robotsFollow: boolean;
    focusKeyword: string | null;
  };
};

export type PathRedirect = { from: string; to: string };

/** Saves a coded page; a slug change adds its 301 in the same transaction. */
export async function updateCodedPage(
  id: number,
  values: CodedPageUpdate,
  redirect: PathRedirect | null,
) {
  await db.transaction(async (tx) => {
    await tx
      .update(pages)
      .set({
        title: values.title,
        slug: values.slug,
        status: values.status,
        publishedAt: values.publishedAt,
        scheduledFor: values.scheduledFor,
        fields: values.fields,
        ...values.seo,
      })
      .where(eq(pages.id, id));
    if (redirect) await addSlugRedirect(tx, redirect.from, redirect.to);
  });
}

/** Top-level generic pages that can be a parent (pages nest one level deep). */
export async function listParentOptions(exceptId: number) {
  return db
    .select({ id: pages.id, title: pages.title, slug: pages.slug })
    .from(pages)
    .where(
      and(
        eq(pages.kind, "generic"),
        isNull(pages.parentId),
        isNull(pages.deletedAt),
        ne(pages.id, exceptId),
      ),
    )
    .orderBy(pages.title);
}

export async function listChildren(id: number) {
  return db
    .select({ id: pages.id, slug: pages.slug })
    .from(pages)
    .where(and(eq(pages.parentId, id), isNull(pages.deletedAt)));
}

export async function createGenericPage(input: { title: string; slug: string; authorId: number }) {
  const [row] = await db
    .insert(pages)
    .values({
      kind: "generic",
      title: input.title,
      slug: input.slug,
      authorId: input.authorId,
      status: "draft",
    })
    .$returningId();
  return row.id;
}

export type GenericPageUpdate = Omit<CodedPageUpdate, "fields"> & {
  parentId: number | null;
  heroHeading: string | null;
  heroSubheading: string | null;
  heroImageId: number | null;
  sections: Page["sections"];
};

/** Saves a generic page and any 301s its URL change needs, atomically. */
export async function updateGenericPage(
  id: number,
  values: GenericPageUpdate,
  redirects: PathRedirect[],
) {
  const { seo, ...rest } = values;
  await db.transaction(async (tx) => {
    await tx
      .update(pages)
      .set({ ...rest, ...seo })
      .where(eq(pages.id, id));
    for (const r of redirects) await addSlugRedirect(tx, r.from, r.to);
  });
}

/**
 * Soft delete (docs/01): the row and slug stay reserved, and `gonePath` (its public URL,
 * when it was ever published) answers 410 from now on.
 */
export async function softDeletePage(
  id: number,
  childRedirects: PathRedirect[],
  gonePath: string | null,
) {
  await db.transaction(async (tx) => {
    await tx
      .update(pages)
      .set({ deletedAt: new Date(), status: "archived" })
      .where(eq(pages.id, id));
    // Children move to the top level rather than pointing at a deleted parent.
    await tx.update(pages).set({ parentId: null }).where(eq(pages.parentId, id));
    for (const r of childRedirects) await addSlugRedirect(tx, r.from, r.to);
    if (gonePath) await markPathGone(tx, gonePath);
  });
}
