import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { listCategoryTree } from "@/db/queries/catalogue";
import { requireUser } from "@/lib/auth/session";
import { categoryPath } from "@/lib/content/paths";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  await requireUser();
  const { deleted } = await searchParams;
  const tree = await listCategoryTree();

  return (
    <>
      <PageHeader
        title="Categories"
        description="Equipment categories, up to two levels. Sort order controls the order on the site."
        actions={
          <Link
            href="/admin/categories/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New category
          </Link>
        }
      />
      {deleted === "1" && <Alert tone="success">Category deleted.</Alert>}
      {tree.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Create a category before adding equipment."
        />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  URL
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Products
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
              {tree.map((c) => (
                <tr
                  key={c.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className={`px-4 py-3 ${c.depth ? "pl-10" : ""}`}>
                    {c.depth ? (
                      <span aria-hidden className="text-muted mr-1">
                        ↳
                      </span>
                    ) : null}
                    <Link
                      href={`/admin/categories/${c.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="text-muted px-4 py-3 font-mono text-xs">{categoryPath(c.slug)}</td>
                  <td className="text-muted px-4 py-3 text-right tabular-nums">
                    <Link href={`/admin/products?category=${c.id}`} className="hover:underline">
                      {c.productCount}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {formatDate(c.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
