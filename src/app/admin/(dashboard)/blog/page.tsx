import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { CONTENT_STATUSES, type ContentStatus } from "@/config/constants";
import { listBlogPosts } from "@/db/queries/blog-posts";
import { requireUser } from "@/lib/auth/session";
import { blogPostPath } from "@/lib/content/paths";
import { formatDate } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Blog posts" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function BlogPostsPage({ searchParams }: PageProps<"/admin/blog">) {
  await requireUser();
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const statusParam = one(params.status);
  const status = (CONTENT_STATUSES as readonly string[]).includes(statusParam ?? "")
    ? (statusParam as ContentStatus)
    : undefined;
  const featured = one(params.featured) === "1";
  const result = await listBlogPosts({
    q,
    status,
    featured,
    page: pageParam(one(params.page)),
  });
  const filtered = Boolean(q || status || featured);

  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Articles that bring in search traffic and show your expertise."
        actions={
          <Link
            href="/admin/blog/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New post
          </Link>
        }
      />
      {one(params.deleted) === "1" && <Alert tone="success">Post deleted.</Alert>}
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
        clearHref="/admin/blog"
      />
      {result.items.length === 0 ? (
        <EmptyState
          title={filtered ? "No posts match these filters" : "No posts yet"}
          description={
            filtered ? undefined : "Write your first article to start bringing in search traffic."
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
                  Category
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
              {result.items.map((post) => (
                <tr
                  key={post.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {post.title}
                    </Link>
                    {post.featured && <span className="text-muted ml-2 text-xs">★ Featured</span>}
                  </td>
                  <td className="text-muted px-4 py-3">{post.category ?? "—"}</td>
                  <td className="text-muted px-4 py-3 font-mono text-xs">
                    {blogPostPath(post.slug)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {formatDate(post.updatedAt)}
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
        basePath="/admin/blog"
        params={{ q, status, featured: featured ? "1" : undefined }}
      />
    </>
  );
}
