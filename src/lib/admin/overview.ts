import type { EnquiryStatus, EnquiryType, LeadEventType } from "@/config/constants";

/**
 * Dashboard overview analytics, computed in plain TypeScript from raw lead rows so the
 * maths is testable without a database. All bucketing is in Pakistan time (UTC+5, no DST).
 */

export const OVERVIEW_RANGES = [7, 30, 90] as const;
export type OverviewRange = (typeof OVERVIEW_RANGES)[number];
export const DEFAULT_OVERVIEW_RANGE: OverviewRange = 30;

export function parseOverviewRange(value: unknown): OverviewRange {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return (OVERVIEW_RANGES as readonly number[]).includes(n)
    ? (n as OverviewRange)
    : DEFAULT_OVERVIEW_RANGE;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

/** Start of the Pakistan calendar day containing `date`, as a UTC instant. */
export function pktDayStart(date: Date): Date {
  const shifted = date.getTime() + PKT_OFFSET_MS;
  return new Date(shifted - (shifted % DAY_MS) - PKT_OFFSET_MS);
}

/** The current window (today plus the previous range-1 days) and the window before it. */
export function overviewWindows(range: OverviewRange, now = new Date()) {
  const start = new Date(pktDayStart(now).getTime() - (range - 1) * DAY_MS);
  const previousStart = new Date(start.getTime() - range * DAY_MS);
  return { start, previousStart, end: now };
}

export type LeadChannel = "enquiry" | LeadEventType;

export type OverviewLeadRow = {
  channel: LeadChannel;
  createdAt: Date;
  /** Enquiries only. */
  status?: EnquiryStatus;
  enquiryType?: EnquiryType;
  productId: number | null;
  productTitle: string | null;
  sourcePage: string | null;
  utmSource: string | null;
  referrer: string | null;
};

export type SeriesKey = "enquiries" | "whatsapp" | "phone" | "email";

const CHANNEL_SERIES: Record<LeadChannel, SeriesKey> = {
  enquiry: "enquiries",
  whatsapp_click: "whatsapp",
  phone_click: "phone",
  email_click: "email",
};

export type Bucket = { start: string; end: string };

export type Overview = {
  range: OverviewRange;
  granularity: "day" | "week";
  buckets: Bucket[];
  series: Record<SeriesKey, number[]>;
  totals: Record<SeriesKey | "leads", { current: number; previous: number }>;
  pipeline: Record<EnquiryStatus, number>;
  /** Replied ÷ non-spam enquiries in the window; null with no enquiries. */
  responseRate: number | null;
  /** [weekday Mon=0..Sun=6][hour 0..23] lead counts, Pakistan time. */
  heatmap: number[][];
  sources: { label: string; n: number }[];
  pages: { path: string; n: number }[];
  enquiryTypes: Record<EnquiryType, number>;
  products: { id: number; title: string; enquiries: number; clicks: number }[];
};

const SOURCE_NAMES: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\./, "Bing"],
  [/(^|\.)(facebook|fb)\.|^(facebook|fb)$/, "Facebook"],
  [/(^|\.)instagram\.|^(instagram|ig)$/, "Instagram"],
  [/(^|\.)linkedin\.|^linkedin$/, "LinkedIn"],
  [/(^|\.)(youtube|youtu)\.|^youtube$/, "YouTube"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$|^(twitter|x)$/, "X / Twitter"],
  [/^google$/, "Google"],
  [/^bing$/, "Bing"],
  [/(^|\.)whatsapp\.|^whatsapp$/, "WhatsApp"],
];

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
};

/** First-touch source: the UTM source when tagged, else the referring site, else Direct. */
export function leadSource(
  row: Pick<OverviewLeadRow, "utmSource" | "referrer">,
  siteHost: string,
): string {
  const tagged = row.utmSource?.trim().toLowerCase();
  const host = tagged ? null : row.referrer ? hostOf(row.referrer) : null;
  const key = tagged || host;
  if (!key || key === siteHost.replace(/^www\./, "")) return "Direct";
  const known = SOURCE_NAMES.find(([pattern]) => pattern.test(key));
  if (known) return known[1];
  return tagged ? key.charAt(0).toUpperCase() + key.slice(1) : key;
}

export function pagePath(sourcePage: string): string {
  try {
    return new URL(sourcePage).pathname || "/";
  } catch {
    return sourcePage;
  }
}

function topN<T extends { n: number }>(items: T[], limit: number): T[] {
  return items.sort((a, b) => b.n - a.n).slice(0, limit);
}

export function buildOverview(
  rows: OverviewLeadRow[],
  range: OverviewRange,
  { now = new Date(), siteHost = "" }: { now?: Date; siteHost?: string } = {},
): Overview {
  const { start, previousStart } = overviewWindows(range, now);
  const granularity = range > 30 ? "week" : "day";
  const bucketDays = granularity === "week" ? 7 : 1;
  const bucketCount = Math.ceil(range / bucketDays);

  const buckets: Bucket[] = Array.from({ length: bucketCount }, (_, i) => {
    const from = start.getTime() + i * bucketDays * DAY_MS;
    const to = Math.min(from + bucketDays * DAY_MS, start.getTime() + range * DAY_MS);
    return { start: new Date(from).toISOString(), end: new Date(to).toISOString() };
  });

  const emptySeries = () => Array<number>(bucketCount).fill(0);
  const series: Overview["series"] = {
    enquiries: emptySeries(),
    whatsapp: emptySeries(),
    phone: emptySeries(),
    email: emptySeries(),
  };
  const totals: Overview["totals"] = {
    leads: { current: 0, previous: 0 },
    enquiries: { current: 0, previous: 0 },
    whatsapp: { current: 0, previous: 0 },
    phone: { current: 0, previous: 0 },
    email: { current: 0, previous: 0 },
  };
  const pipeline: Overview["pipeline"] = { new: 0, read: 0, replied: 0, spam: 0 };
  const enquiryTypes: Overview["enquiryTypes"] = { general: 0, product: 0, b2b: 0 };
  const heatmap = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  const sources = new Map<string, number>();
  const pages = new Map<string, number>();
  const products = new Map<number, Overview["products"][number]>();

  for (const row of rows) {
    const time = row.createdAt.getTime();
    if (time < previousStart.getTime() || time > now.getTime()) continue;
    const isEnquiry = row.channel === "enquiry";
    const current = time >= start.getTime();

    if (isEnquiry && current && row.status) pipeline[row.status] += 1;
    // Spam is not a lead: it counts in the inbox pipeline and nowhere else.
    if (isEnquiry && row.status === "spam") continue;

    const key = CHANNEL_SERIES[row.channel];
    const period = current ? "current" : "previous";
    totals[key][period] += 1;
    totals.leads[period] += 1;
    if (!current) continue;

    const index = Math.floor((time - start.getTime()) / (bucketDays * DAY_MS));
    if (index < bucketCount) series[key][index] += 1;

    const local = new Date(time + PKT_OFFSET_MS);
    heatmap[(local.getUTCDay() + 6) % 7][local.getUTCHours()] += 1;

    const source = leadSource(row, siteHost);
    sources.set(source, (sources.get(source) ?? 0) + 1);
    if (row.sourcePage) {
      const path = pagePath(row.sourcePage);
      pages.set(path, (pages.get(path) ?? 0) + 1);
    }
    if (isEnquiry && row.enquiryType) enquiryTypes[row.enquiryType] += 1;
    if (row.productId && row.productTitle) {
      const entry = products.get(row.productId) ?? {
        id: row.productId,
        title: row.productTitle,
        enquiries: 0,
        clicks: 0,
      };
      if (isEnquiry) entry.enquiries += 1;
      else entry.clicks += 1;
      products.set(row.productId, entry);
    }
  }

  const answerable = pipeline.new + pipeline.read + pipeline.replied;

  return {
    range,
    granularity,
    buckets,
    series,
    totals,
    pipeline,
    responseRate: answerable ? pipeline.replied / answerable : null,
    heatmap,
    sources: topN(
      [...sources].map(([label, n]) => ({ label, n })),
      6,
    ),
    pages: topN(
      [...pages].map(([path, n]) => ({ path, n })),
      6,
    ),
    enquiryTypes,
    products: [...products.values()]
      .sort(
        (a, b) => b.enquiries + b.clicks - (a.enquiries + a.clicks) || b.enquiries - a.enquiries,
      )
      .slice(0, 5),
  };
}

/** Percentage change, or null when there is nothing to compare against. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return (current - previous) / previous;
}
