import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { listPages } from "@/db/queries/pages";
import { requireUser } from "@/lib/auth/session";
import { codedPagePath } from "@/lib/content/paths";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesListPage() {
  await requireUser();
  const items = await listPages();

  return (
    <>
      <PageHeader
        title="Pages"
        description="The site's static pages. Their layout and copy are coded; here you manage each page's URL, publishing and SEO."
      />
      {items.length === 0 ? (
        <EmptyState title="No pages yet" />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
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
              {items.map((page) => (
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
                  <td className="text-muted px-4 py-3 font-mono text-xs">
                    {codedPagePath(page.key, page.slug)}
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
    </>
  );
}
