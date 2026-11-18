import type { Metadata } from "next";
import Link from "next/link";

import { EnquiryStatusBadge } from "@/components/admin/leads/enquiry-status-badge";
import { BreakdownTabs } from "@/components/admin/overview/breakdown-tabs";
import { LeadHeatmap } from "@/components/admin/overview/lead-heatmap";
import { LeadsChart, type ChartSeries } from "@/components/admin/overview/leads-chart";
import { KpiCard, Panel, PanelLink } from "@/components/admin/overview/panels";
import { OverviewFrame, RangeTabs } from "@/components/admin/overview/range-tabs";
import { env } from "@/config/env";
import { ENQUIRY_TYPES, type ContentStatus, type EnquiryStatus } from "@/config/constants";
import {
  getContentCounts,
  getInboxSnapshot,
  getOverviewLeadRows,
  type ContentCounts,
} from "@/db/queries/dashboard";
import { countNewEnquiries } from "@/db/queries/leads";
import { buildOverview, parseOverviewRange, type Overview } from "@/lib/admin/overview";
import { requireUser } from "@/lib/auth/session";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_TYPE_LABELS } from "@/lib/validation/enquiries";

export const metadata: Metadata = { title: "Dashboard" };

const PKT = "Asia/Karachi";
const fmt = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: PKT, ...options });
const dayMonth = fmt({ day: "numeric", month: "short" });
const weekdayDayMonth = fmt({ weekday: "short", day: "numeric", month: "short" });
const longDate = fmt({ weekday: "long", day: "numeric", month: "long" });

function bucketLabels(overview: Overview) {
  const labels = overview.buckets.map((b) => dayMonth.format(new Date(b.start)));
  const tooltipLabels = overview.buckets.map((b) => {
    if (overview.granularity === "day") return weekdayDayMonth.format(new Date(b.start));
    const last = new Date(new Date(b.end).getTime() - 1);
    return `${dayMonth.format(new Date(b.start))} – ${dayMonth.format(last)}`;
  });
  return { labels, tooltipLabels };
}

function greeting(now: Date) {
  const hour = Number(fmt({ hour: "numeric", hourCycle: "h23" }).format(now));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function timeAgo(date: Date, now: Date) {
  const minutes = Math.round((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return dayMonth.format(date);
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const range = parseOverviewRange((await searchParams).range);
  const [rows, inbox, newCount, content] = await Promise.all([
    getOverviewLeadRows(range),
    getInboxSnapshot(),
    countNewEnquiries(),
    getContentCounts(),
  ]);
  const now = new Date();
  const overview = buildOverview(rows, range, {
    now,
    siteHost: new URL(env.NEXT_PUBLIC_SITE_URL).hostname,
  });
  const { labels, tooltipLabels } = bucketLabels(overview);
  const period = `previous ${range} days`;
  const { series, totals } = overview;
  const callsAndEmail = series.phone.map((n, i) => n + series.email[i]);
  const allLeads = series.enquiries.map((n, i) => n + series.whatsapp[i] + callsAndEmail[i]);

  const chartSeries: ChartSeries[] = [
    { key: "enquiries", label: "Enquiries", color: "var(--chart-1)", values: series.enquiries },
    { key: "whatsapp", label: "WhatsApp", color: "var(--chart-2)", values: series.whatsapp },
    { key: "phone", label: "Calls", color: "var(--chart-3)", values: series.phone },
    { key: "email", label: "Email", color: "var(--chart-4)", values: series.email },
  ];

  return (
    <OverviewFrame range={range}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-muted text-sm">{longDate.format(now)}</p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-balance sm:text-2xl">
            {greeting(now)}, {user.name.split(" ")[0]}
          </h1>
        </div>
        <RangeTabs />
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <li className="min-w-0">
          <KpiCard
            href="/admin/enquiries"
            label="Total leads"
            icon="spark"
            value={totals.leads.current}
            previous={totals.leads.previous}
            series={allLeads}
            periodLabel={period}
          />
        </li>
        <li className="min-w-0">
          <KpiCard
            href="/admin/enquiries"
            label="Form enquiries"
            icon="enquiries"
            value={totals.enquiries.current}
            previous={totals.enquiries.previous}
            series={series.enquiries}
            periodLabel={period}
          />
        </li>
        <li className="min-w-0">
          <KpiCard
            href="/admin/lead-events?type=whatsapp_click"
            label="WhatsApp chats"
            icon="whatsapp"
            value={totals.whatsapp.current}
            previous={totals.whatsapp.previous}
            series={series.whatsapp}
            periodLabel={period}
            tone="steel"
          />
        </li>
        <li className="min-w-0">
          <KpiCard
            href="/admin/lead-events"
            label="Calls & email"
            icon="phone"
            value={totals.phone.current + totals.email.current}
            previous={totals.phone.previous + totals.email.previous}
            series={callsAndEmail}
            periodLabel={period}
            tone="steel"
          />
        </li>
      </ul>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          className="lg:col-span-8"
          title="Leads over time"
          description={`Per ${overview.granularity}, Pakistan time. Spam is excluded.`}
        >
          <LeadsChart series={chartSeries} labels={labels} tooltipLabels={tooltipLabels} />
        </Panel>
        <InboxPanel
          className="lg:col-span-4"
          newCount={newCount}
          oldestNewAt={inbox.oldestNewAt}
          pipeline={overview.pipeline}
          responseRate={overview.responseRate}
          now={now}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          className="lg:col-span-5"
          title="Where leads come from"
          description="First touch: campaign tag, then referring site."
        >
          <BreakdownTabs
            tabs={[
              {
                key: "sources",
                label: "Sources",
                empty: "No leads in this period yet.",
                rows: overview.sources,
              },
              {
                key: "pages",
                label: "Pages",
                empty: "No page data in this period yet.",
                rows: overview.pages.map((p) => ({ label: p.path, n: p.n, mono: true })),
              },
              {
                key: "types",
                label: "Enquiry type",
                empty: "No enquiries in this period yet.",
                rows: ENQUIRY_TYPES.map((t) => ({
                  label: ENQUIRY_TYPE_LABELS[t],
                  n: overview.enquiryTypes[t],
                })).filter((r) => r.n > 0),
              },
            ]}
          />
        </Panel>
        <Panel
          className="lg:col-span-7"
          title="When leads arrive"
          description="By weekday and hour. Useful for staffing replies."
        >
          <LeadHeatmap grid={overview.heatmap} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          title="Equipment driving leads"
          description="Enquiries and WhatsApp/call clicks from equipment pages."
          action={<PanelLink href="/admin/products">Equipment</PanelLink>}
        >
          <TopProducts products={overview.products} />
        </Panel>
        <Panel
          className="lg:col-span-5"
          title="Latest enquiries"
          action={<PanelLink href="/admin/enquiries">Inbox</PanelLink>}
        >
          <RecentEnquiries items={inbox.recent} now={now} />
        </Panel>
      </div>

      <ContentStrip counts={content} />
    </OverviewFrame>
  );
}

// ---------------------------------------------------------------- panels

const PIPELINE: { status: EnquiryStatus; color: string }[] = [
  { status: "new", color: "var(--chart-1)" },
  { status: "read", color: "var(--chart-3)" },
  { status: "replied", color: "var(--chart-2)" },
  { status: "spam", color: "var(--chart-grid)" },
];

function InboxPanel({
  className,
  newCount,
  oldestNewAt,
  pipeline,
  responseRate,
  now,
}: {
  className: string;
  newCount: number;
  oldestNewAt: Date | null;
  pipeline: Overview["pipeline"];
  responseRate: number | null;
  now: Date;
}) {
  const total = Object.values(pipeline).reduce((a, b) => a + b, 0);
  return (
    <Panel className={className} title="Inbox" description="Enquiry status in this period.">
      <Link
        href="/admin/enquiries?status=new"
        className={`group/inbox flex items-center gap-4 rounded-lg border p-4 transition-[border-color,transform] duration-150 ease-out active:scale-[0.99] ${
          newCount
            ? "border-primary/25 bg-primary-surface hover:border-primary/50"
            : "border-border bg-surface-muted/60 hover:border-border-strong"
        }`}
      >
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{newCount}</span>
        <span className="min-w-0 flex-1 text-sm leading-snug">
          <span className="block font-medium">
            {newCount === 1 ? "enquiry" : "enquiries"} awaiting a reply
          </span>
          <span className="text-muted block">
            {oldestNewAt ? `Oldest ${timeAgo(oldestNewAt, now)}` : "You're all caught up"}
          </span>
        </span>
        <span
          aria-hidden
          className="text-muted group-hover/inbox:text-primary transition-[color,transform] duration-150 ease-out group-hover/inbox:translate-x-0.5"
        >
          →
        </span>
      </Link>

      <div className="flex flex-col gap-3">
        <div aria-hidden className="bg-chart-track flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {total > 0 &&
            PIPELINE.map(({ status, color }) =>
              pipeline[status] ? (
                <span
                  key={status}
                  style={{ width: `${(pipeline[status] / total) * 100}%`, background: color }}
                />
              ) : null,
            )}
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {PIPELINE.map(({ status, color }) => (
            <div key={status} className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
              <dt className="text-muted flex-1">{ENQUIRY_STATUS_LABELS[status]}</dt>
              <dd className="font-medium tabular-nums">{pipeline[status]}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="border-border mt-auto flex items-end justify-between gap-4 border-t pt-4">
        <div>
          <p className="text-muted text-sm">Response rate</p>
          <p className="text-xl font-semibold tracking-tight tabular-nums">
            {responseRate === null ? "—" : `${Math.round(responseRate * 100)}%`}
          </p>
        </div>
        <p className="text-subtle max-w-40 text-right text-xs">
          Replied ÷ all non-spam enquiries received in this period.
        </p>
      </div>
    </Panel>
  );
}

function TopProducts({ products }: { products: Overview["products"] }) {
  if (products.length === 0) {
    return (
      <p className="text-muted py-8 text-center text-sm">
        No product leads in this period yet. They appear once product pages get enquiries or
        WhatsApp clicks.
      </p>
    );
  }
  const max = Math.max(...products.map((p) => p.enquiries + p.clicks));
  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-3.5">
        {products.map((p, i) => {
          const total = p.enquiries + p.clicks;
          return (
            <li key={p.id} className="flex items-center gap-3">
              <span className="text-subtle w-4 text-xs tabular-nums">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="hover:text-primary truncate text-sm font-medium transition-colors"
                  >
                    {p.title}
                  </Link>
                  <span className="text-muted shrink-0 text-xs tabular-nums">
                    <span className="text-foreground font-semibold">{total}</span> lead
                    {total === 1 ? "" : "s"}
                  </span>
                </div>
                <div
                  aria-label={`${p.enquiries} enquir${p.enquiries === 1 ? "y" : "ies"}, ${p.clicks} click${p.clicks === 1 ? "" : "s"}`}
                  role="img"
                  className="bg-chart-track flex h-1.5 overflow-hidden rounded-full"
                >
                  <span className="bg-chart-1" style={{ width: `${(p.enquiries / max) * 100}%` }} />
                  <span className="bg-chart-2" style={{ width: `${(p.clicks / max) * 100}%` }} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="text-muted flex gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-chart-1 size-2 rounded-full" /> Enquiries
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-chart-2 size-2 rounded-full" /> WhatsApp & calls
        </span>
      </div>
    </div>
  );
}

function RecentEnquiries({
  items,
  now,
}: {
  items: Awaited<ReturnType<typeof getInboxSnapshot>>["recent"];
  now: Date;
}) {
  if (items.length === 0) {
    return (
      <p className="text-muted py-8 text-center text-sm">
        Enquiries from the website&apos;s forms will appear here.
      </p>
    );
  }
  return (
    <ul className="-mx-2 -my-1 flex flex-col">
      {items.map((e) => {
        const initials = e.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("");
        return (
          <li key={e.id}>
            <Link
              href={`/admin/enquiries/${e.id}`}
              className="hover:bg-surface-muted/70 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors duration-150"
            >
              <span
                aria-hidden
                className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  e.status === "new"
                    ? "bg-primary-surface text-primary"
                    : "bg-surface-muted text-muted"
                }`}
              >
                {initials || "?"}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm ${e.status === "new" ? "font-semibold" : "font-medium"}`}
                >
                  {e.name}
                  {e.company && <span className="text-muted font-normal"> · {e.company}</span>}
                </span>
                <span className="text-muted block truncate text-xs">
                  {e.productTitle ?? ENQUIRY_TYPE_LABELS[e.type]}
                  {e.city ? ` · ${e.city}` : ""}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <EnquiryStatusBadge status={e.status} />
                <time className="text-subtle text-[11px]" dateTime={e.createdAt.toISOString()}>
                  {timeAgo(e.createdAt, now)}
                </time>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const CONTENT: { key: keyof ContentCounts; label: string; href: string }[] = [
  { key: "products", label: "Equipment", href: "/admin/products" },
  { key: "caseStudies", label: "Case studies", href: "/admin/case-studies" },
  { key: "blogPosts", label: "Blog posts", href: "/admin/blog" },
  { key: "pages", label: "Pages", href: "/admin/pages" },
];

const CONTENT_STATUS: { status: ContentStatus; label: string; className: string }[] = [
  { status: "published", label: "live", className: "bg-chart-2" },
  { status: "scheduled", label: "scheduled", className: "bg-chart-1" },
  { status: "draft", label: "draft", className: "bg-chart-3" },
];

function ContentStrip({ counts }: { counts: ContentCounts }) {
  return (
    <section aria-label="Content" className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {CONTENT.map(({ key, label, href }) => {
        const c = counts[key];
        const total = c.published + c.scheduled + c.draft;
        return (
          <Link
            key={key}
            href={href}
            className="border-border bg-surface hover:border-border-strong flex flex-col gap-3 rounded-xl border p-4 shadow-xs transition-[border-color,transform] duration-150 ease-out active:scale-[0.99]"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-muted text-sm">{label}</span>
              <span className="text-sm">
                <span className="text-lg font-semibold tabular-nums">{c.published}</span>
                <span className="text-muted"> live</span>
              </span>
            </div>
            <div
              aria-hidden
              className="bg-chart-track flex h-1.5 gap-0.5 overflow-hidden rounded-full"
            >
              {total > 0 &&
                CONTENT_STATUS.map(({ status, className }) =>
                  c[status] ? (
                    <span
                      key={status}
                      className={className}
                      style={{ width: `${(c[status] / total) * 100}%` }}
                    />
                  ) : null,
                )}
            </div>
            <p className="text-subtle text-xs">
              {CONTENT_STATUS.filter(({ status }) => status !== "published")
                .map(({ status, label: l }) => `${c[status]} ${l}`)
                .join(" · ")}
              {c.archived ? ` · ${c.archived} archived` : ""}
            </p>
          </Link>
        );
      })}
    </section>
  );
}
