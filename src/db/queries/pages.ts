import { and, eq, isNull, ne } from "drizzle-orm";

import { CODED_PAGE_KEYS, type ContentStatus } from "@/config/constants";
import { db } from "@/db/client";
import { blogPosts, caseStudies, pages, productCategories, products } from "@/db/schema";
import { addSlugRedirect } from "./redirects";

export type Page = typeof pages.$inferSelect;

/** Every static page, in the site's order (CODED_PAGE_KEYS). There are only a handful. */
export async function listPages() {
  const rows = await db
    .select({
      id: pages.id,
      key: pages.key,
      title: pages.title,
      slug: pages.slug,
      status: pages.status,
      updatedAt: pages.updatedAt,
    })
    .from(pages)
    .where(isNull(pages.deletedAt));
  const order = (key: string) => (CODED_PAGE_KEYS as readonly string[]).indexOf(key);
  return rows.sort((a, b) => order(a.key) - order(b.key));
}

export async function getPage(id: number): Promise<Page | undefined> {
  return db.query.pages.findFirst({ where: and(eq(pages.id, id), isNull(pages.deletedAt)) });
}

/** Whether another page already has this slug. */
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
export async function listOtherTitles(except: {
  entity: "page" | "caseStudy" | "product" | "category" | "blogPost";
  id: number;
}) {
  const skip = (entity: typeof except.entity) => (except.entity === entity ? except.id : -1);
  const [pageRows, caseRows, productRows, categoryRows, blogRows] = await Promise.all([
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
    db
      .select({ title: blogPosts.title, seoTitle: blogPosts.seoTitle })
      .from(blogPosts)
      .where(and(isNull(blogPosts.deletedAt), ne(blogPosts.id, skip("blogPost")))),
  ]);
  return [...pageRows, ...caseRows, ...productRows, ...categoryRows, ...blogRows];
}

export type CodedPageUpdate = {
  title: string;
  slug: string;
  status: ContentStatus;
  publishedAt: Date | null;
  scheduledFor: Date | null;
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
    secondaryKeywords: string | null;
  };
  featuredImageId: number | null;
};

export type PathRedirect = { from: string; to: string };

/** Saves a page; a slug change adds its 301 in the same transaction. */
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
        featuredImageId: values.featuredImageId,
        ...values.seo,
      })
      .where(eq(pages.id, id));
    if (redirect) await addSlugRedirect(tx, redirect.from, redirect.to);
  });
}
