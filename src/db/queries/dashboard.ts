import { asc, count, desc, eq, gte, isNull } from "drizzle-orm";

import type { ContentStatus } from "@/config/constants";
import { db } from "@/db/client";
import { blogPosts, caseStudies, enquiries, leadEvents, pages, products } from "@/db/schema";
import { overviewWindows, type OverviewLeadRow, type OverviewRange } from "@/lib/admin/overview";

// Leads are low-volume B2B traffic; the cap only guards memory if tracking is ever flooded.
const ROW_CAP = 50_000;

/** Raw lead rows for the current and previous window; aggregation is in lib/admin/overview. */
export async function getOverviewLeadRows(range: OverviewRange): Promise<OverviewLeadRow[]> {
  const { previousStart } = overviewWindows(range);
  const attribution = {
    createdAt: enquiries.createdAt,
    productId: enquiries.productId,
    productTitle: products.title,
    sourcePage: enquiries.sourcePage,
    utmSource: enquiries.utmSource,
    referrer: enquiries.referrer,
  };
  const [enquiryRows, eventRows] = await Promise.all([
    db
      .select({ ...attribution, status: enquiries.status, enquiryType: enquiries.type })
      .from(enquiries)
      .leftJoin(products, eq(enquiries.productId, products.id))
      .where(gte(enquiries.createdAt, previousStart))
      .limit(ROW_CAP),
    db
      .select({
        channel: leadEvents.type,
        createdAt: leadEvents.createdAt,
        productId: leadEvents.productId,
        productTitle: products.title,
        sourcePage: leadEvents.sourcePage,
        utmSource: leadEvents.utmSource,
        referrer: leadEvents.referrer,
      })
      .from(leadEvents)
      .leftJoin(products, eq(leadEvents.productId, products.id))
      .where(gte(leadEvents.createdAt, previousStart))
      .limit(ROW_CAP),
  ]);
  return [...enquiryRows.map((r) => ({ ...r, channel: "enquiry" as const })), ...eventRows];
}

/** Latest enquiries for the overview, plus how long the oldest unread one has waited. */
export async function getInboxSnapshot() {
  const [recent, [oldestNew]] = await Promise.all([
    db
      .select({
        id: enquiries.id,
        name: enquiries.name,
        company: enquiries.company,
        city: enquiries.city,
        type: enquiries.type,
        status: enquiries.status,
        createdAt: enquiries.createdAt,
        productTitle: products.title,
      })
      .from(enquiries)
      .leftJoin(products, eq(enquiries.productId, products.id))
      .orderBy(desc(enquiries.createdAt), desc(enquiries.id))
      .limit(6),
    db
      .select({ createdAt: enquiries.createdAt })
      .from(enquiries)
      .where(eq(enquiries.status, "new"))
      .orderBy(asc(enquiries.createdAt))
      .limit(1),
  ]);
  return { recent, oldestNewAt: oldestNew?.createdAt ?? null };
}

export type ContentCounts = Record<
  "products" | "caseStudies" | "blogPosts" | "pages",
  Record<ContentStatus, number>
>;

/** Live (not deleted) records per content type and status. */
export async function getContentCounts(): Promise<ContentCounts> {
  const tables = { products, caseStudies, blogPosts, pages } as const;
  const entries = await Promise.all(
    Object.entries(tables).map(async ([key, table]) => {
      const rows = await db
        .select({ status: table.status, n: count() })
        .from(table)
        .where(isNull(table.deletedAt))
        .groupBy(table.status);
      const byStatus: Record<ContentStatus, number> = {
        draft: 0,
        published: 0,
        scheduled: 0,
        archived: 0,
      };
      for (const r of rows) byStatus[r.status] = r.n;
      return [key, byStatus] as const;
    }),
  );
  return Object.fromEntries(entries) as ContentCounts;
}
