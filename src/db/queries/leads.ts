import { and, count, desc, eq, gte, isNotNull, like, lt, or, sql, type SQL } from "drizzle-orm";

import type { EnquiryStatus, EnquiryType, LeadEventType } from "@/config/constants";
import { db } from "@/db/client";
import { enquiries, leadEvents, products } from "@/db/schema";

export type Enquiry = typeof enquiries.$inferSelect;

export const LEADS_PAGE_SIZE = 25;

export type DateRange = { from?: Date; to?: Date };

const inRange = (
  column: typeof enquiries.createdAt | typeof leadEvents.createdAt,
  range: DateRange,
) => {
  const parts: SQL[] = [];
  if (range.from) parts.push(gte(column, range.from));
  if (range.to) parts.push(lt(column, range.to));
  return parts;
};

// ------------------------------------------------------------------ enquiries

export type EnquiryFilters = DateRange & {
  q?: string;
  status?: EnquiryStatus;
  type?: EnquiryType;
};

function enquiryWhere(filters: EnquiryFilters) {
  const conditions: SQL[] = [...inRange(enquiries.createdAt, filters)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        like(enquiries.name, term),
        like(enquiries.email, term),
        like(enquiries.phone, term),
        like(enquiries.company, term),
        like(enquiries.message, term),
      )!,
    );
  }
  if (filters.status) conditions.push(eq(enquiries.status, filters.status));
  if (filters.type) conditions.push(eq(enquiries.type, filters.type));
  return conditions.length ? and(...conditions) : undefined;
}

const enquiryListColumns = {
  id: enquiries.id,
  type: enquiries.type,
  name: enquiries.name,
  email: enquiries.email,
  phone: enquiries.phone,
  company: enquiries.company,
  city: enquiries.city,
  message: enquiries.message,
  status: enquiries.status,
  sourcePage: enquiries.sourcePage,
  utmSource: enquiries.utmSource,
  utmMedium: enquiries.utmMedium,
  utmCampaign: enquiries.utmCampaign,
  createdAt: enquiries.createdAt,
  productTitle: products.title,
};

export async function listEnquiries(filters: EnquiryFilters & { page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where = enquiryWhere(filters);
  const [items, [{ total }]] = await Promise.all([
    db
      .select(enquiryListColumns)
      .from(enquiries)
      .leftJoin(products, eq(enquiries.productId, products.id))
      .where(where)
      .orderBy(desc(enquiries.createdAt), desc(enquiries.id))
      .limit(LEADS_PAGE_SIZE)
      .offset((page - 1) * LEADS_PAGE_SIZE),
    db.select({ total: count() }).from(enquiries).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / LEADS_PAGE_SIZE)) };
}

/** Everything matching the filters, for CSV export (capped so a export can't exhaust memory). */
export async function exportEnquiries(filters: EnquiryFilters, limit = 10_000) {
  return db
    .select({ ...enquiryListColumns, notes: enquiries.notes, referrer: enquiries.referrer })
    .from(enquiries)
    .leftJoin(products, eq(enquiries.productId, products.id))
    .where(enquiryWhere(filters))
    .orderBy(desc(enquiries.createdAt))
    .limit(limit);
}

export async function getEnquiry(id: number) {
  const [row] = await db
    .select({ enquiry: enquiries, productTitle: products.title, productSlug: products.slug })
    .from(enquiries)
    .leftJoin(products, eq(enquiries.productId, products.id))
    .where(eq(enquiries.id, id))
    .limit(1);
  return row;
}

export async function updateEnquiry(
  id: number,
  values: { status?: EnquiryStatus; notes?: string | null },
) {
  await db.update(enquiries).set(values).where(eq(enquiries.id, id));
}

/** Marks a new enquiry read; returns whether it changed (only "new" moves to "read"). */
export async function markEnquiryRead(id: number): Promise<boolean> {
  const rows = await db
    .update(enquiries)
    .set({ status: "read" })
    .where(and(eq(enquiries.id, id), eq(enquiries.status, "new")))
    .returning({ id: enquiries.id });
  return rows.length > 0;
}

export async function countNewEnquiries(): Promise<number> {
  const [{ n }] = await db
    .select({ n: count() })
    .from(enquiries)
    .where(eq(enquiries.status, "new"));
  return n;
}

// ---------------------------------------------------------------- lead events

export type LeadEventFilters = DateRange & { type?: LeadEventType; q?: string };

function leadEventWhere(filters: LeadEventFilters) {
  const conditions: SQL[] = [...inRange(leadEvents.createdAt, filters)];
  if (filters.type) conditions.push(eq(leadEvents.type, filters.type));
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        like(leadEvents.sourcePage, term),
        like(leadEvents.utmCampaign, term),
        like(products.title, term),
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

const leadEventColumns = {
  id: leadEvents.id,
  type: leadEvents.type,
  sourcePage: leadEvents.sourcePage,
  referrer: leadEvents.referrer,
  utmSource: leadEvents.utmSource,
  utmMedium: leadEvents.utmMedium,
  utmCampaign: leadEvents.utmCampaign,
  createdAt: leadEvents.createdAt,
  productId: leadEvents.productId,
  productTitle: products.title,
};

export async function listLeadEvents(filters: LeadEventFilters & { page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where = leadEventWhere(filters);
  const [items, [{ total }]] = await Promise.all([
    db
      .select(leadEventColumns)
      .from(leadEvents)
      .leftJoin(products, eq(leadEvents.productId, products.id))
      .where(where)
      .orderBy(desc(leadEvents.createdAt), desc(leadEvents.id))
      .limit(LEADS_PAGE_SIZE)
      .offset((page - 1) * LEADS_PAGE_SIZE),
    db
      .select({ total: count() })
      .from(leadEvents)
      .leftJoin(products, eq(leadEvents.productId, products.id))
      .where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / LEADS_PAGE_SIZE)) };
}

export async function exportLeadEvents(filters: LeadEventFilters, limit = 50_000) {
  return db
    .select(leadEventColumns)
    .from(leadEvents)
    .leftJoin(products, eq(leadEvents.productId, products.id))
    .where(leadEventWhere(filters))
    .orderBy(desc(leadEvents.createdAt))
    .limit(limit);
}

/** Totals per type plus the top source pages and products, for the summary cards. */
export async function summarizeLeadEvents(days = 30) {
  const window = gte(leadEvents.createdAt, new Date(Date.now() - days * 24 * 60 * 60 * 1000));
  const [byType, topPages, topProducts] = await Promise.all([
    db
      .select({ type: leadEvents.type, n: count() })
      .from(leadEvents)
      .where(window)
      .groupBy(leadEvents.type),
    db
      .select({ sourcePage: leadEvents.sourcePage, n: count() })
      .from(leadEvents)
      .where(and(window, isNotNull(leadEvents.sourcePage)))
      .groupBy(leadEvents.sourcePage)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db
      .select({ productId: leadEvents.productId, title: products.title, n: count() })
      .from(leadEvents)
      .innerJoin(products, eq(leadEvents.productId, products.id))
      .where(window)
      .groupBy(leadEvents.productId, products.title)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
  ]);
  return { byType, topPages, topProducts };
}

export async function insertLeadEvent(values: typeof leadEvents.$inferInsert) {
  await db.insert(leadEvents).values(values);
}
