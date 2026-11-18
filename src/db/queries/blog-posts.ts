import { and, count, desc, eq, isNull, like, ne, or, type SQL } from "drizzle-orm";

import type { ContentStatus } from "@/config/constants";
import { db } from "@/db/client";
import { blogPosts } from "@/db/schema";
import { addSlugRedirect, markPathGone } from "./redirects";

export type BlogPost = typeof blogPosts.$inferSelect;

export const BLOG_POSTS_PAGE_SIZE = 25;

export async function listBlogPosts(filters: {
  q?: string;
  status?: ContentStatus;
  featured?: boolean;
  page?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [isNull(blogPosts.deletedAt)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(or(like(blogPosts.title, term), like(blogPosts.category, term))!);
  }
  if (filters.status) conditions.push(eq(blogPosts.status, filters.status));
  if (filters.featured) conditions.push(eq(blogPosts.featured, true));
  const where = and(...conditions);

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        slug: blogPosts.slug,
        category: blogPosts.category,
        status: blogPosts.status,
        featured: blogPosts.featured,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(where)
      .orderBy(desc(blogPosts.updatedAt))
      .limit(BLOG_POSTS_PAGE_SIZE)
      .offset((page - 1) * BLOG_POSTS_PAGE_SIZE),
    db.select({ total: count() }).from(blogPosts).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / BLOG_POSTS_PAGE_SIZE)) };
}

export async function getBlogPost(id: number): Promise<BlogPost | undefined> {
  return db.query.blogPosts.findFirst({
    where: and(eq(blogPosts.id, id), isNull(blogPosts.deletedAt)),
  });
}

/** Slug clash with another post; deleted ones keep their slug (410). */
export async function findBlogPostSlugConflict(
  slug: string,
  exceptId: number | null,
): Promise<"live" | "deleted" | null> {
  const row = await db.query.blogPosts.findFirst({
    columns: { id: true, deletedAt: true },
    where:
      exceptId === null
        ? eq(blogPosts.slug, slug)
        : and(eq(blogPosts.slug, slug), ne(blogPosts.id, exceptId)),
  });
  if (!row) return null;
  return row.deletedAt ? "deleted" : "live";
}

export async function createBlogPost(input: { title: string; slug: string; authorId: number }) {
  const [row] = await db
    .insert(blogPosts)
    .values({ ...input, status: "draft" })
    .$returningId();
  return row.id;
}

export type BlogPostUpdate = Omit<
  typeof blogPosts.$inferInsert,
  "id" | "createdAt" | "updatedAt" | "deletedAt" | "authorId"
>;

export async function updateBlogPost(
  id: number,
  values: BlogPostUpdate,
  redirect: { from: string; to: string } | null,
) {
  await db.transaction(async (tx) => {
    await tx.update(blogPosts).set(values).where(eq(blogPosts.id, id));
    if (redirect) await addSlugRedirect(tx, redirect.from, redirect.to);
  });
}

/** Soft delete; `gonePath` (its URL, if it was ever published) answers 410 from now on. */
export async function softDeleteBlogPost(id: number, gonePath: string | null) {
  await db.transaction(async (tx) => {
    await tx
      .update(blogPosts)
      .set({ deletedAt: new Date(), status: "archived", featured: false })
      .where(eq(blogPosts.id, id));
    if (gonePath) await markPathGone(tx, gonePath);
  });
}
