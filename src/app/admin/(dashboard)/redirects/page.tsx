import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import {
  GONE_STATUS_CODE,
  REDIRECT_STATUS_CODES,
  type RedirectRowStatus,
} from "@/config/constants";
import { listRedirects } from "@/db/queries/redirects";
import { hasRole, requireUser } from "@/lib/auth/session";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Redirects" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const ORIGINS = ["manual", "automatic"] as const;

export default async function RedirectsPage({ searchParams }: PageProps<"/admin/redirects">) {
  const user = await requireUser();
  if (!hasRole(user, ["admin"])) {
    return (
      <EmptyState
        title="You don't have access to redirects"
        description="Ask an administrator if an old link needs to point somewhere new."
      />
    );
  }

  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const originParam = one(params.origin);
  const origin = ORIGINS.find((o) => o === originParam);
  const statusParam = Number(one(params.status));
  const statusCode = [...REDIRECT_STATUS_CODES, GONE_STATUS_CODE].find((c) => c === statusParam) as
    RedirectRowStatus | undefined;
  const result = await listRedirects({
    q,
    origin,
    statusCode,
    page: pageParam(one(params.page)),
  });
  const filtered = Boolean(q || origin || statusCode);
  const imported = one(params.imported);

  return (
    <>
      <PageHeader
        title="Redirects"
        description="Send old addresses to their new pages. Changing a published URL adds one automatically."
        actions={
          <>
            <Link
              href="/admin/redirects/import"
              className="border-border bg-surface hover:bg-surface-muted inline-flex min-h-10 items-center rounded-md border px-4 text-sm font-medium"
            >
              Import
            </Link>
            <Link
              href="/admin/redirects/new"
              className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
            >
              New redirect
            </Link>
          </>
        }
      />
      {one(params.saved) === "1" && <Alert tone="success">Redirect added.</Alert>}
      {one(params.deleted) === "1" && <Alert tone="success">Redirect deleted.</Alert>}
      {imported !== undefined && (
        <Alert tone="success">
          Import finished: {Number(imported) || 0} added, {Number(one(params.updated)) || 0}{" "}
          replaced.
        </Alert>
      )}
      <ListFilters
        q={q}
        selects={[
          {
            name: "origin",
            label: "Created",
            value: origin ?? "",
            options: [
              { value: "manual", label: "By hand" },
              { value: "automatic", label: "Automatically" },
            ],
          },
          {
            name: "status",
            label: "Type",
            value: statusCode ? String(statusCode) : "",
            options: [
              { value: "301", label: "301 permanent" },
              { value: "302", label: "302 temporary" },
              { value: "410", label: "410 gone (deleted)" },
            ],
          },
        ]}
        clearHref="/admin/redirects"
      />
      {result.items.length === 0 ? (
        <EmptyState
          title={filtered ? "No redirects match these filters" : "No redirects yet"}
          description={
            filtered
              ? undefined
              : "Add one by hand, or import the old website's addresses before launch."
          }
        />
      ) : (
        <>
          <p className="text-muted text-sm">
            {result.total} redirect{result.total === 1 ? "" : "s"}
          </p>
          <div className="border-border bg-surface overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="border-border text-muted border-b text-xs uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Old path
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    New path
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Hits
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((r) => (
                  <tr
                    key={r.id}
                    className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                  >
                    <td className="max-w-xs px-4 py-3">
                      <Link
                        href={`/admin/redirects/${r.id}`}
                        className="text-primary font-mono text-xs break-all hover:underline"
                      >
                        {r.fromPath}
                      </Link>
                      {r.automatic && <span className="text-muted ml-2 text-xs">Automatic</span>}
                    </td>
                    <td className="text-muted max-w-xs px-4 py-3 font-mono text-xs break-all">
                      {r.toPath ?? (
                        <span className="font-sans break-normal">Gone (content deleted)</span>
                      )}
                    </td>
                    <td className="text-muted px-4 py-3">{r.statusCode}</td>
                    <td className="text-muted px-4 py-3 whitespace-nowrap">
                      {r.hits}
                      {r.lastHitAt && (
                        <span className="block text-xs">last {formatDateTime(r.lastHitAt)}</span>
                      )}
                    </td>
                    <td className="text-muted px-4 py-3 whitespace-nowrap">
                      {formatDate(r.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        basePath="/admin/redirects"
        params={{ q, origin, status: statusCode ? String(statusCode) : undefined }}
      />
    </>
  );
}
