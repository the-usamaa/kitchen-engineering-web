import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  AVAILABILITIES,
  CONTENT_STATUSES,
  type Availability,
  type ContentStatus,
} from "@/config/constants";
import { listCategoryTree, listProducts } from "@/db/queries/catalogue";
import { requireUser } from "@/lib/auth/session";
import { formatPriceRange } from "@/lib/content/price";
import { formatDate } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Equipment" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const pick = <T extends string>(allowed: readonly T[], value: string | undefined) =>
  (allowed as readonly string[]).includes(value ?? "") ? (value as T) : undefined;
const AVAILABILITY_LABELS: Record<Availability, string> = {
  in_stock: "In stock",
  on_order: "On order",
  discontinued: "Discontinued",
};

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requireUser();
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const status = pick<ContentStatus>(CONTENT_STATUSES, one(params.status));
  const availability = pick<Availability>(AVAILABILITIES, one(params.availability));
  const categoryId = Number(one(params.category)) || undefined;
  const featured = one(params.featured) === "1";

  const [result, categories] = await Promise.all([
    listProducts({
      q,
      status,
      availability,
      categoryId,
      featured,
      page: pageParam(one(params.page)),
    }),
    listCategoryTree(),
  ]);
  const filtered = Boolean(q || status || availability || categoryId || featured);

  return (
    <>
      <PageHeader
        title="Equipment"
        description="The catalogue. Featured equipment sort first."
        actions={
          <Link
            href="/admin/products/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New product
          </Link>
        }
      />
      {one(params.deleted) === "1" && <Alert tone="success">Equipment deleted.</Alert>}
      <ListFilters
        q={q}
        selects={[
          {
            name: "category",
            label: "Category",
            value: categoryId ? String(categoryId) : "",
            options: categories.map((c) => ({
              value: String(c.id),
              label: `${c.depth ? "— " : ""}${c.name}`,
            })),
          },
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
            name: "availability",
            label: "Availability",
            value: availability ?? "",
            options: AVAILABILITIES.map((a) => ({ value: a, label: AVAILABILITY_LABELS[a] })),
          },
          {
            name: "featured",
            label: "Featured",
            value: featured ? "1" : "",
            options: [{ value: "1", label: "Featured only" }],
          },
        ]}
        clearHref="/admin/products"
      />
      {result.items.length === 0 ? (
        <EmptyState title={filtered ? "No equipment matches these filters" : "No equipment yet"} />
      ) : (
        <>
          <p className="text-muted text-sm">
            {result.total} product{result.total === 1 ? "" : "s"}
          </p>
          <div className="border-border bg-surface overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="border-border text-muted border-b text-xs uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Availability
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
                {result.items.map((p) => (
                  <tr
                    key={p.id}
                    className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="text-primary font-medium hover:underline"
                      >
                        {p.title}
                      </Link>
                      {p.featured && <span className="text-muted ml-2 text-xs">★ Featured</span>}
                      {p.sku && <span className="text-muted block font-mono text-xs">{p.sku}</span>}
                    </td>
                    <td className="text-muted px-4 py-3">{p.categoryName ?? "—"}</td>
                    <td className="text-muted px-4 py-3 whitespace-nowrap tabular-nums">
                      {p.priceDisplay === "range"
                        ? (formatPriceRange(p.priceMin, p.priceMax) ?? "—")
                        : "On request"}
                    </td>
                    <td className="text-muted px-4 py-3">{AVAILABILITY_LABELS[p.availability]}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="text-muted px-4 py-3 whitespace-nowrap">
                      {formatDate(p.updatedAt)}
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
        basePath="/admin/products"
        params={{
          q,
          status,
          availability,
          category: categoryId ? String(categoryId) : undefined,
          featured: featured ? "1" : undefined,
        }}
      />
    </>
  );
}
