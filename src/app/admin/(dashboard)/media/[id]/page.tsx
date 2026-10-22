import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DeleteMediaButton } from "@/components/admin/media/delete-media-button";
import { MediaTextForm } from "@/components/admin/media/media-text-form";
import { ReplaceMediaButton } from "@/components/admin/media/replace-media-button";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/ui/card";
import { findMediaUsage, getMedia } from "@/db/queries/media";
import { requireUser } from "@/lib/auth/session";
import { toMediaItem } from "@/lib/media/service";
import { formatBytes, formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Media file" };

export default async function MediaDetailPage({ params }: PageProps<"/admin/media/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await getMedia(id) : undefined;
  if (!row) notFound();

  const item = toMediaItem(row);
  const usage = await findMediaUsage(id);
  const isImage = item.mime.startsWith("image/");

  return (
    <>
      <PageHeader
        title={item.filename}
        actions={
          <>
            <ReplaceMediaButton id={item.id} isImage={isImage} />
            <DeleteMediaButton id={item.id} inUse={usage.length > 0} />
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="flex items-center justify-center">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of the stored original
            <img
              src={item.url}
              alt={item.altText ?? ""}
              className="max-h-[60vh] w-auto rounded-md object-contain"
            />
          ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener"
              className="text-primary hover:underline"
            >
              Open PDF in a new tab
            </a>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-4 font-semibold">Details</h2>
            <MediaTextForm
              id={item.id}
              values={{ altText: item.altText ?? "", caption: item.caption ?? "" }}
            />
          </Card>
          <Card>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Type</dt>
              <dd>{item.mime}</dd>
              <dt className="text-muted">Size</dt>
              <dd>{formatBytes(item.size)}</dd>
              {item.width && item.height && (
                <>
                  <dt className="text-muted">Dimensions</dt>
                  <dd>
                    {item.width}×{item.height}
                  </dd>
                </>
              )}
              <dt className="text-muted">Uploaded</dt>
              <dd>{formatDate(item.createdAt)}</dd>
              <dt className="text-muted">URL</dt>
              <dd className="break-all">{item.url}</dd>
            </dl>
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">Used in</h2>
            {usage.length === 0 ? (
              <p className="text-muted text-sm">Not used anywhere yet.</p>
            ) : (
              <ul className="flex flex-col gap-1 text-sm">
                {usage.map((u) => (
                  <li key={`${u.entity}-${u.id}`}>
                    <span className="text-muted capitalize">{u.entity}:</span> {u.label}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
