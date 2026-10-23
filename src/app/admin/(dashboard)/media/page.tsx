import type { Metadata } from "next";
import Link from "next/link";

import { MediaFilters } from "@/components/admin/media/media-filters";
import { MediaGrid } from "@/components/admin/media/media-grid";
import { LibraryUpload } from "@/components/admin/media/library-upload";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { listMedia } from "@/db/queries/media";
import { requireUser } from "@/lib/auth/session";
import { toMediaItem } from "@/lib/media/service";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Media" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function MediaLibraryPage({ searchParams }: PageProps<"/admin/media">) {
  await requireUser();
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const typeParam = one(params.type);
  const type = typeParam === "image" || typeParam === "document" ? typeParam : undefined;
  const missingAlt = one(params.missingAlt) === "1";
  const page = pageParam(one(params.page));

  const result = await listMedia({ q, type, missingAlt, page });
  const filtered = Boolean(q || type || missingAlt);

  return (
    <>
      <PageHeader
        title="Media"
        description="Images and PDFs used across the site. JPG, PNG, WebP, AVIF up to 10 MB; PDF up to 20 MB."
        actions={<LibraryUpload />}
      />
      {one(params.deleted) === "1" && <Alert tone="success">File deleted.</Alert>}
      <MediaFilters q={q} type={type} missingAlt={missingAlt} />

      {result.items.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No files match these filters"
            action={
              <Link href="/admin/media" className="text-primary text-sm hover:underline">
                Clear filters
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="No media yet"
            description="Upload images and PDFs to use them on the site."
          />
        )
      ) : (
        <>
          <p className="text-muted text-sm">
            {result.total} file{result.total === 1 ? "" : "s"}
          </p>
          <MediaGrid items={result.items.map(toMediaItem)} />
          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            basePath="/admin/media"
            params={{ q, type, missingAlt: missingAlt ? "1" : undefined }}
          />
        </>
      )}
    </>
  );
}
