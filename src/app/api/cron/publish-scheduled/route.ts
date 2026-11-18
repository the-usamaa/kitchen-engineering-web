import { createHash, timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { env } from "@/config/env";
import { recordAudit } from "@/db/queries/audit";
import { deleteExpiredRateLimits } from "@/db/queries/rate-limits";
import { publishDueContent, type DueKind } from "@/db/queries/scheduled";

const digest = (value: string) => createHash("sha256").update(value).digest();

function authorized(request: Request): boolean {
  if (!env.CRON_SECRET) return false;
  const given = request.headers.get("authorization") ?? "";
  // Compare fixed-length digests so the check takes the same time for any input.
  return timingSafeEqual(digest(given), digest(`Bearer ${env.CRON_SECRET}`));
}

const LIST_TAG: Record<DueKind, string> = {
  pages: CACHE_TAGS.pages,
  caseStudies: CACHE_TAGS.caseStudies,
  blogPosts: CACHE_TAGS.blogPosts,
  productCategories: CACHE_TAGS.categories,
  products: CACHE_TAGS.products,
};
const ITEM_TAG: Partial<Record<DueKind, (slug: string) => string>> = {
  pages: CACHE_TAGS.page,
  caseStudies: CACHE_TAGS.caseStudy,
  blogPosts: CACHE_TAGS.blogPost,
  products: CACHE_TAGS.product,
};
const AUDIT_ENTITY: Record<DueKind, string> = {
  pages: "page",
  caseStudies: "case_study",
  blogPosts: "blog_post",
  productCategories: "category",
  products: "product",
};

/** Scheduled publishing, run by Hostinger's cron every few minutes (docs/06). */
export async function POST(request: Request) {
  if (!authorized(request)) return new Response("Not found", { status: 404 });

  const published = await publishDueContent();
  for (const [kind, rows] of Object.entries(published) as [DueKind, typeof published.pages][]) {
    if (rows.length === 0) continue;
    revalidateTag(LIST_TAG[kind], { expire: 0 });
    // A product or sub-category going live changes the category pages that list it.
    if (kind === "products" || kind === "productCategories") {
      revalidateTag(CACHE_TAGS.categories, { expire: 0 });
    }
    for (const row of rows) {
      const itemTag = ITEM_TAG[kind];
      if (itemTag) revalidateTag(itemTag(row.slug), { expire: 0 });
      await recordAudit({
        userId: null,
        action: "publish",
        entity: AUDIT_ENTITY[kind],
        entityId: row.id,
        diff: { scheduled: true },
      });
    }
  }
  await deleteExpiredRateLimits();

  const counts = Object.fromEntries(
    Object.entries(published).map(([kind, rows]) => [kind, rows.length]),
  );
  return Response.json(
    { ok: true, published: counts },
    { headers: { "Cache-Control": "no-store" } },
  );
}
