import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { RedirectForm } from "@/components/admin/redirects/redirect-form";
import { EmptyState } from "@/components/ui/empty-state";
import { getRedirect } from "@/db/queries/redirects";
import { deleteRedirectAction } from "@/lib/admin/redirect-actions";
import { hasRole, requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Edit redirect" };

export default async function EditRedirectPage({ params }: PageProps<"/admin/redirects/[id]">) {
  const user = await requireUser();
  if (!hasRole(user, ["admin"])) {
    return <EmptyState title="You don't have access to redirects" />;
  }
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await getRedirect(id) : undefined;
  if (!row) notFound();

  const hits = row.hits
    ? `${row.hits} hit${row.hits === 1 ? "" : "s"}${row.lastHitAt ? `, last ${formatDateTime(row.lastHitAt)}` : ""}`
    : "No hits yet";

  return (
    <>
      <PageHeader
        title={row.fromPath}
        description={`${row.automatic ? "Added automatically when a URL changed" : "Added by hand"} · ${hits}`}
        actions={
          <ConfirmDeleteButton
            action={deleteRedirectAction.bind(null, row.id)}
            title="Delete this redirect?"
            description={`${row.fromPath} will show "page not found" unless a page uses that address.`}
          />
        }
      />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        {/* key: remount with the stored values after a save (the target may be flattened) */}
        <RedirectForm
          key={row.updatedAt.getTime()}
          id={row.id}
          values={{
            fromPath: row.fromPath,
            toPath: row.toPath,
            statusCode: String(row.statusCode) as "301" | "302",
          }}
        />
      </div>
    </>
  );
}
