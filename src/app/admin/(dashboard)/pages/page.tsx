import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { CONTENT_STATUSES, type CodedPageKey, type ContentStatus } from "@/config/constants";
import { listPages } from "@/db/queries/pages";
import { requireUser } from "@/lib/auth/session";
import { codedPagePath, genericPagePath } from "@/lib/content/paths";
import { formatDate } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Pages" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function PagesListPage({ searchParams }: PageProps<"/admin/pages">) {
  await requireUser();
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const statusParam = one(params.status);
  const status = (CONTENT_STATUSES as readonly string[]).includes(statusParam ?? "")
    ? (statusParam as ContentStatus)
    : undefined;
  const result = await listPages({ q, status, page: pageParam(one(params.page)) });

  return (
    <>
      <PageHeader
        title="Pages"
        description="Coded pages (Home, About, B2B, Contact, FAQs) have a fixed layout with editable fields. Generic pages are built from sections."
        actions={
          <Link
            href="/admin/pages/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New page
          </Link>
        }
      />
      {one(params.deleted) === "1" && <Alert tone="success">Page deleted.</Alert>}
      <ListFilters
        q={q}
        selects={[
          {
            name: "status",
            label: "Status",
            value: status ?? "",
            options: CONTENT_STATUSES.map((s) => ({
              value: s,
              label: s[0].toUpperCase() + s.slice(1),
            })),
          },
        ]}
        clearHref="/admin/pages"
      />
      {result.items.length === 0 ? (
        <EmptyState title={q || status ? "No pages match these filters" : "No pages yet"} />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Type
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  URL
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((page) => (
                <tr
                  key={page.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/pages/${page.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {page.title}
                    </Link>
                  </td>
                  <td className="text-muted px-4 py-3">
                    {page.kind === "coded" ? "Coded" : "Generic"}
                  </td>
                  <td className="text-muted px-4 py-3 font-mono text-xs">
                    {page.kind === "coded" && page.key
                      ? codedPagePath(page.key as CodedPageKey, page.slug)
                      : genericPagePath(page.slug, page.parentSlug)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={page.status} />
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {formatDate(page.updatedAt)}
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
        basePath="/admin/pages"
        params={{ q, status }}
      />
    </>
  );
}
