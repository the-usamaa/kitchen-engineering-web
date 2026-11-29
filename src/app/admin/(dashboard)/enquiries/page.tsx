import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { EnquiryStatusBadge } from "@/components/admin/leads/enquiry-status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/config/constants";
import { listEnquiries } from "@/db/queries/leads";
import { asksForCustomisation } from "@/lib/validation/customisation";
import { enquiryFiltersFrom, filterQuery } from "@/lib/admin/lead-filters";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_TYPE_LABELS } from "@/lib/validation/enquiries";

export const metadata: Metadata = { title: "Enquiries" };

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireUser();
  const { raw, filters, page } = enquiryFiltersFrom(await searchParams);
  const result = await listEnquiries({ ...filters, page });
  const filtered = Object.values(raw).some(Boolean);

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Messages from the website's enquiry forms. Opening a new enquiry marks it as read."
        actions={
          <a
            href={`/api/admin/enquiries/export${filterQuery(raw)}`}
            className="border-border bg-surface hover:bg-surface-muted inline-flex min-h-10 items-center rounded-md border px-4 text-sm font-medium"
          >
            Export CSV
          </a>
        }
      />
      <ListFilters
        q={raw.q}
        selects={[
          {
            name: "status",
            label: "Status",
            value: raw.status,
            options: ENQUIRY_STATUSES.map((s) => ({ value: s, label: ENQUIRY_STATUS_LABELS[s] })),
          },
          {
            name: "type",
            label: "Type",
            value: raw.type,
            options: ENQUIRY_TYPES.map((t) => ({ value: t, label: ENQUIRY_TYPE_LABELS[t] })),
          },
        ]}
        dateRange={{ from: raw.from, to: raw.to }}
        clearHref="/admin/enquiries"
      />
      {result.items.length === 0 ? (
        <EmptyState
          title={filtered ? "No enquiries match these filters" : "No enquiries yet"}
          description={
            filtered ? undefined : "Enquiries from the website's forms will appear here."
          }
        />
      ) : (
        <>
          <p className="text-muted text-sm">
            {result.total} enquir{result.total === 1 ? "y" : "ies"}
          </p>
          <ul className="border-border bg-surface divide-border divide-y rounded-lg border">
            {result.items.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/admin/enquiries/${e.id}`}
                  className="hover:bg-surface-muted/50 flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm ${e.status === "new" ? "font-semibold" : "font-medium"}`}
                    >
                      {e.name}
                      {e.company ? (
                        <span className="text-muted font-normal"> · {e.company}</span>
                      ) : null}
                      {e.city ? <span className="text-muted font-normal"> · {e.city}</span> : null}
                      {asksForCustomisation(e.message) ? (
                        <span className="border-border ml-2 rounded border px-1.5 py-0.5 text-xs font-semibold">
                          Customisation
                        </span>
                      ) : null}
                    </p>
                    <p className="text-muted truncate text-sm">{e.message}</p>
                    <p className="text-muted mt-0.5 text-xs">
                      {ENQUIRY_TYPE_LABELS[e.type]}
                      {e.productTitle ? ` · ${e.productTitle}` : ""}
                      {e.utmSource
                        ? ` · via ${e.utmSource}${e.utmMedium ? `/${e.utmMedium}` : ""}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <EnquiryStatusBadge status={e.status} />
                    <time
                      className="text-muted text-xs whitespace-nowrap"
                      dateTime={e.createdAt.toISOString()}
                    >
                      {formatDateTime(e.createdAt)}
                    </time>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        basePath="/admin/enquiries"
        params={raw}
      />
    </>
  );
}
