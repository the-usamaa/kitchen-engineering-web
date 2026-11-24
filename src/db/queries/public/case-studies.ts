import { and, asc, count, desc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { caseStudies } from "@/db/schema";
import { caseStudyPath } from "@/lib/content/paths";
import { isLive, withoutPrivate } from "./live";

export const PUBLIC_CASE_STUDIES_PAGE_SIZE = 12;

export type CaseStudyCard = {
  id: number;
  title: string;
  slug: string;
  path: string;
  summary: string | null;
  clientName: string | null;
  industry: string | null;
  location: string | null;
  featuredImageId: number | null;
  featured: boolean;
  publishedAt: Date | null;
};

const cardColumns = {
  id: caseStudies.id,
  title: caseStudies.title,
  slug: caseStudies.slug,
  summary: caseStudies.summary,
  clientName: caseStudies.clientName,
  industry: caseStudies.industry,
  location: caseStudies.location,
  featuredImageId: caseStudies.featuredImageId,
  featured: caseStudies.featured,
  publishedAt: caseStudies.publishedAt,
};

const withPath = <T extends { slug: string }>(row: T) => ({
  ...row,
  path: caseStudyPath(row.slug),
});

const order = [
  desc(caseStudies.featured),
  asc(caseStudies.sortOrder),
  desc(caseStudies.publishedAt),
];

function tagList() {
  cacheLife("max");
  cacheTag(CACHE_TAGS.caseStudies);
}

/** Industries of live case studies, for the archive filter chips. */
export async function listCaseStudyIndustries(): Promise<string[]> {
  "use cache";
  tagList();

  const rows = await db
    .selectDistinct({ industry: caseStudies.industry })
    .from(caseStudies)
    .where(and(isLive(caseStudies), isNotNull(caseStudies.industry), ne(caseStudies.industry, "")))
    .orderBy(asc(caseStudies.industry));
  return rows.flatMap((r) => r.industry ?? []);
}

export async function listPublicCaseStudies(page = 1, industry?: string) {
  "use cache";
  tagList();

  const current = Math.max(1, page);
  const where = industry
    ? and(isLive(caseStudies), eq(caseStudies.industry, industry))
    : isLive(caseStudies);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(cardColumns)
      .from(caseStudies)
      .where(where)
      .orderBy(...order)
      .limit(PUBLIC_CASE_STUDIES_PAGE_SIZE)
      .offset((current - 1) * PUBLIC_CASE_STUDIES_PAGE_SIZE),
    db.select({ total: count() }).from(caseStudies).where(where),
  ]);
  return {
    items: rows.map(withPath),
    total,
    page: current,
    pageCount: Math.max(1, Math.ceil(total / PUBLIC_CASE_STUDIES_PAGE_SIZE)),
  };
}

/** For case_study_list blocks: featured first, or newest first. */
export async function listLatestCaseStudies(
  limit: number,
  source: "featured" | "latest",
): Promise<CaseStudyCard[]> {
  "use cache";
  tagList();

  const rows = await db
    .select(cardColumns)
    .from(caseStudies)
    .where(
      source === "featured"
        ? and(isLive(caseStudies), eq(caseStudies.featured, true))
        : isLive(caseStudies),
    )
    .orderBy(...(source === "featured" ? order : [desc(caseStudies.publishedAt)]))
    .limit(limit);
  return rows.map(withPath);
}

/** Cards for hand-picked ids, in the given order; unpublished or deleted ones are dropped. */
export async function listCaseStudyCards(ids: number[]): Promise<CaseStudyCard[]> {
  if (ids.length === 0) return [];
  return loadCards(ids);
}

async function loadCards(ids: number[]): Promise<CaseStudyCard[]> {
  "use cache";
  tagList();

  const rows = await db
    .select(cardColumns)
    .from(caseStudies)
    .where(and(isLive(caseStudies), inArray(caseStudies.id, ids)));
  const byId = new Map(rows.map((row) => [row.id, withPath(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export type PublicCaseStudy = Omit<
  typeof caseStudies.$inferSelect,
  "authorId" | "focusKeyword" | "secondaryKeywords"
> & {
  path: string;
  related: CaseStudyCard[];
};

export async function getCaseStudyBySlug(slug: string): Promise<PublicCaseStudy | null> {
  "use cache";
  tagList();
  cacheTag(CACHE_TAGS.caseStudy(slug));

  const [row] = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.slug, slug), isLive(caseStudies)))
    .limit(1);
  if (!row) return null;

  const study = withoutPrivate(row);
  const related = await listCaseStudyCards(
    study.relatedCaseStudyIds.filter((id) => id !== study.id),
  );
  return { ...withPath(study), related };
}
