import { and, count, desc, eq, isNull, like, ne, or, type SQL } from "drizzle-orm";

import type { ContentStatus, PageKind } from "@/config/constants";
import { db } from "@/db/client";
import { caseStudies, pages, productCategories, products } from "@/db/schema";
import { addSlugRedirect } from "./redirects";

export type Page = typeof pages.$inferSelect;

export const PAGES_PAGE_SIZE = 25;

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
      })
      .from(pages)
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

export async function isPageSlugTaken(slug: string, exceptId: number): Promise<boolean> {
  const row = await db.query.pages.findFirst({
    columns: { id: true },
    where: and(eq(pages.slug, slug), ne(pages.id, exceptId)),
  });
  return Boolean(row);
}

/**
 * Titles (SEO override or plain title) of every other live record, for the duplicate
 * title warning. Raw titles are returned; the caller applies the title template.
 */
export async function listOtherTitles(except: { entity: "page"; id: number }) {
  const [pageRows, caseRows, productRows, categoryRows] = await Promise.all([
    db
      .select({ title: pages.title, seoTitle: pages.seoTitle })
      .from(pages)
      .where(and(isNull(pages.deletedAt), ne(pages.id, except.id))),
    db
      .select({ title: caseStudies.title, seoTitle: caseStudies.seoTitle })
      .from(caseStudies)
      .where(isNull(caseStudies.deletedAt)),
    db
      .select({ title: products.title, seoTitle: products.seoTitle })
      .from(products)
      .where(isNull(products.deletedAt)),
    db
      .select({ title: productCategories.name, seoTitle: productCategories.seoTitle })
      .from(productCategories)
      .where(isNull(productCategories.deletedAt)),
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

/** Saves a coded page; a slug change adds its 301 in the same transaction. */
export async function updateCodedPage(
  id: number,
  values: CodedPageUpdate,
  redirect: { from: string; to: string } | null,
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
