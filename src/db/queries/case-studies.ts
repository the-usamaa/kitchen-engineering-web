import { and, asc, count, desc, eq, isNull, like, ne, or, type SQL } from "drizzle-orm";

import type { ContentStatus } from "@/config/constants";
import { db } from "@/db/client";
import { caseStudies } from "@/db/schema";
import { addSlugRedirect, markPathGone } from "./redirects";

export type CaseStudy = typeof caseStudies.$inferSelect;

export const CASE_STUDIES_PAGE_SIZE = 25;

export async function listCaseStudies(filters: {
  q?: string;
  status?: ContentStatus;
  featured?: boolean;
  page?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [isNull(caseStudies.deletedAt)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        like(caseStudies.title, term),
        like(caseStudies.clientName, term),
        like(caseStudies.industry, term),
      )!,
    );
  }
  if (filters.status) conditions.push(eq(caseStudies.status, filters.status));
  if (filters.featured) conditions.push(eq(caseStudies.featured, true));
  const where = and(...conditions);

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: caseStudies.id,
        title: caseStudies.title,
        slug: caseStudies.slug,
        clientName: caseStudies.clientName,
        industry: caseStudies.industry,
        status: caseStudies.status,
        featured: caseStudies.featured,
        updatedAt: caseStudies.updatedAt,
      })
      .from(caseStudies)
      .where(where)
      .orderBy(desc(caseStudies.featured), asc(caseStudies.sortOrder), desc(caseStudies.updatedAt))
      .limit(CASE_STUDIES_PAGE_SIZE)
      .offset((page - 1) * CASE_STUDIES_PAGE_SIZE),
    db.select({ total: count() }).from(caseStudies).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / CASE_STUDIES_PAGE_SIZE)) };
}

export async function getCaseStudy(id: number): Promise<CaseStudy | undefined> {
  return db.query.caseStudies.findFirst({
    where: and(eq(caseStudies.id, id), isNull(caseStudies.deletedAt)),
  });
}

/** Slug clash with another case study; deleted ones keep their slug (410 later). */
export async function findCaseStudySlugConflict(
  slug: string,
  exceptId: number | null,
): Promise<"live" | "deleted" | null> {
  const row = await db.query.caseStudies.findFirst({
    columns: { id: true, deletedAt: true },
    where:
      exceptId === null
        ? eq(caseStudies.slug, slug)
        : and(eq(caseStudies.slug, slug), ne(caseStudies.id, exceptId)),
  });
  if (!row) return null;
  return row.deletedAt ? "deleted" : "live";
}

export async function createCaseStudy(input: { title: string; slug: string; authorId: number }) {
  const [row] = await db
    .insert(caseStudies)
    .values({ ...input, status: "draft" })
    .$returningId();
  return row.id;
}

export type CaseStudyUpdate = Omit<
  typeof caseStudies.$inferInsert,
  "id" | "createdAt" | "updatedAt" | "deletedAt" | "authorId"
>;

export async function updateCaseStudy(
  id: number,
  values: CaseStudyUpdate,
  redirect: { from: string; to: string } | null,
) {
  await db.transaction(async (tx) => {
    await tx.update(caseStudies).set(values).where(eq(caseStudies.id, id));
    if (redirect) await addSlugRedirect(tx, redirect.from, redirect.to);
  });
}

/** Soft delete; `gonePath` (its URL, if it was ever published) answers 410 from now on. */
export async function softDeleteCaseStudy(id: number, gonePath: string | null) {
  await db.transaction(async (tx) => {
    await tx
      .update(caseStudies)
      .set({ deletedAt: new Date(), status: "archived", featured: false })
      .where(eq(caseStudies.id, id));
    if (gonePath) await markPathGone(tx, gonePath);
  });
}
