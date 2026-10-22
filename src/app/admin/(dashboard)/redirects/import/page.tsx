import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/page-header";
import { RedirectImportForm } from "@/components/admin/redirects/redirect-import-form";
import { EmptyState } from "@/components/ui/empty-state";
import { hasRole, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Import redirects" };

export default async function ImportRedirectsPage() {
  const user = await requireUser();
  if (!hasRole(user, ["admin"])) {
    return <EmptyState title="You don't have access to redirects" />;
  }
  return (
    <>
      <PageHeader
        title="Import redirects"
        description="Map the old website's addresses to the new pages in one go. Existing redirects from the same old path are replaced; if any row has a problem, nothing is imported."
      />
      <div className="border-border bg-surface max-w-3xl rounded-lg border p-5 sm:p-6">
        <RedirectImportForm />
      </div>
    </>
  );
}
