import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LEAD_EVENT_TYPES, type LeadEventType } from "@/config/constants";
import { listLeadEvents, summarizeLeadEvents } from "@/db/queries/leads";
import { filterQuery, leadEventFiltersFrom } from "@/lib/admin/lead-filters";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";

export const metadata: Metadata = { title: "WhatsApp & calls" };

const TYPE_LABELS: Record<LeadEventType, string> = {
  whatsapp_click: "WhatsApp",
  phone_click: "Phone call",
  email_click: "Email",
};

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

const pathOf = (url: string | null) => {
  if (!url) return "—";
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

export default async function LeadEventsPage({ searchParams }: PageProps<"/admin/lead-events">) {
  await requireUser();
  const { raw, filters, page } = leadEventFiltersFrom(await searchParams);
  const [result, summary] = await Promise.all([
    listLeadEvents({ ...filters, page }),
    summarizeLeadEvents(30),
  ]);
  const totals = Object.fromEntries(summary.byType.map((r) => [r.type, r.n])) as Partial<
    Record<LeadEventType, number>
  >;

  return (
    <>
      <PageHeader
        title="WhatsApp & calls"
        description="Clicks on WhatsApp, phone and email links. The chat or call itself happens off the site, so this shows where those leads started."
        actions={
          <a
            href={`/api/admin/lead-events/export${filterQuery(raw)}`}
            className="border-border bg-surface hover:bg-surface-muted inline-flex min-h-10 items-center rounded-md border px-4 text-sm font-medium"
          >
            Export CSV
          </a>
        }
      />

      <section aria-label="Last 30 days" className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="text-muted mb-2 text-sm">Last 30 days</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {LEAD_EVENT_TYPES.map((t) => (
              <li key={t} className="flex justify-between">
                <span>{TYPE_LABELS[t]}</span>
                <span className="font-semibold tabular-nums">{totals[t] ?? 0}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="text-muted mb-2 text-sm">Top pages</h2>
          {summary.topPages.length === 0 ? (
            <p className="text-muted text-sm">No clicks yet.</p>
          ) : (
            <ol className="flex flex-col gap-1 text-sm">
              {summary.topPages.map((p) => (
                <li key={p.sourcePage} className="flex justify-between gap-3">
                  <span className="truncate font-mono text-xs">{pathOf(p.sourcePage)}</span>
                  <span className="tabular-nums">{p.n}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card>
          <h2 className="text-muted mb-2 text-sm">Top equipment</h2>
          {summary.topProducts.length === 0 ? (
            <p className="text-muted text-sm">No equipment clicks yet.</p>
          ) : (
            <ol className="flex flex-col gap-1 text-sm">
              {summary.topProducts.map((p) => (
                <li key={p.productId} className="flex justify-between gap-3">
                  <Link
                    href={`/admin/products/${p.productId}`}
                    className="text-primary truncate hover:underline"
                  >
                    {p.title}
                  </Link>
                  <span className="tabular-nums">{p.n}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </section>

      <ListFilters
        q={raw.q}
        selects={[
          {
            name: "type",
            label: "Type",
            value: raw.type,
            options: LEAD_EVENT_TYPES.map((t) => ({ value: t, label: TYPE_LABELS[t] })),
          },
        ]}
        dateRange={{ from: raw.from, to: raw.to }}
        clearHref="/admin/lead-events"
      />

      {result.items.length === 0 ? (
        <EmptyState
          title={
            Object.values(raw).some(Boolean) ? "No clicks match these filters" : "No clicks yet"
          }
          description="Clicks are recorded once the public site's WhatsApp and call buttons are live."
        />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  When
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Type
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Page
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Product
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Came from
                </th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((e) => (
                <tr key={e.id} className="border-border border-b last:border-0">
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {formatDateTime(e.createdAt)}
                  </td>
                  <td className="px-4 py-3">{TYPE_LABELS[e.type]}</td>
                  <td className="px-4 py-3 font-mono text-xs">{pathOf(e.sourcePage)}</td>
                  <td className="px-4 py-3">
                    {e.productId && e.productTitle ? (
                      <Link
                        href={`/admin/products/${e.productId}`}
                        className="text-primary hover:underline"
                      >
                        {e.productTitle}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="text-muted px-4 py-3 text-xs">
                    {[e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ") ||
                      (e.referrer ? hostOf(e.referrer) : "Direct")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        basePath="/admin/lead-events"
        params={raw}
      />
    </>
  );
}
