import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { CONTENT_STATUSES, type ContentStatus } from "@/config/constants";
import { listCaseStudies } from "@/db/queries/case-studies";
import { requireUser } from "@/lib/auth/session";
import { caseStudyPath } from "@/lib/content/paths";
import { formatDate } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Case studies" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function CaseStudiesPage({ searchParams }: PageProps<"/admin/case-studies">) {
  await requireUser();
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const statusParam = one(params.status);
  const status = (CONTENT_STATUSES as readonly string[]).includes(statusParam ?? "")
    ? (statusParam as ContentStatus)
    : undefined;
  const featured = one(params.featured) === "1";
  const result = await listCaseStudies({
    q,
    status,
    featured,
    page: pageParam(one(params.page)),
  });
  const filtered = Boolean(q || status || featured);

  return (
    <>
      <PageHeader
        title="Case studies"
        description="Projects you've delivered. Featured ones show first."
        actions={
          <Link
            href="/admin/case-studies/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New case study
          </Link>
        }
      />
      {one(params.deleted) === "1" && <Alert tone="success">Case study deleted.</Alert>}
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
          {
            name: "featured",
            label: "Featured",
            value: featured ? "1" : "",
            options: [{ value: "1", label: "Featured only" }],
          },
        ]}
        clearHref="/admin/case-studies"
      />
      {result.items.length === 0 ? (
        <EmptyState
          title={filtered ? "No case studies match these filters" : "No case studies yet"}
          description={
            filtered
              ? undefined
              : "Add your first project to start building trust with new clients."
          }
        />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Client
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
              {result.items.map((study) => (
                <tr
                  key={study.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/case-studies/${study.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {study.title}
                    </Link>
                    {study.featured && <span className="text-muted ml-2 text-xs">★ Featured</span>}
                  </td>
                  <td className="text-muted px-4 py-3">
                    {study.clientName ?? "—"}
                    {study.industry ? ` · ${study.industry}` : ""}
                  </td>
                  <td className="text-muted px-4 py-3 font-mono text-xs">
                    {caseStudyPath(study.slug)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={study.status} />
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {formatDate(study.updatedAt)}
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
        basePath="/admin/case-studies"
        params={{ q, status, featured: featured ? "1" : undefined }}
      />
    </>
  );
}
