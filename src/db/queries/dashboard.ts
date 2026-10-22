import { and, count, eq, gte, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { caseStudies, enquiries, leadEvents, pages, products } from "@/db/schema";

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

export async function getDashboardCounts() {
  const since = daysAgo(30);
  const [
    [newEnquiries],
    [recentEnquiries],
    [whatsappClicks],
    [liveProducts],
    [liveCases],
    [livePages],
  ] = await Promise.all([
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select({ n: count() }).from(enquiries).where(gte(enquiries.createdAt, since)),
    db
      .select({ n: count() })
      .from(leadEvents)
      .where(and(eq(leadEvents.type, "whatsapp_click"), gte(leadEvents.createdAt, since))),
    db
      .select({ n: count() })
      .from(products)
      .where(and(eq(products.status, "published"), isNull(products.deletedAt))),
    db
      .select({ n: count() })
      .from(caseStudies)
      .where(and(eq(caseStudies.status, "published"), isNull(caseStudies.deletedAt))),
    db
      .select({ n: count() })
      .from(pages)
      .where(and(eq(pages.status, "published"), isNull(pages.deletedAt))),
  ]);

  return {
    newEnquiries: newEnquiries.n,
    enquiriesLast30Days: recentEnquiries.n,
    whatsappClicksLast30Days: whatsappClicks.n,
    publishedProducts: liveProducts.n,
    publishedCaseStudies: liveCases.n,
    publishedPages: livePages.n,
  };
}
