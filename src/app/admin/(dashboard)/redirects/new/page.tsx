import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/page-header";
import { RedirectForm } from "@/components/admin/redirects/redirect-form";
import { EmptyState } from "@/components/ui/empty-state";
import { hasRole, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New redirect" };

export default async function NewRedirectPage() {
  const user = await requireUser();
  if (!hasRole(user, ["admin"])) {
    return <EmptyState title="You don't have access to redirects" />;
  }
  return (
    <>
      <PageHeader
        title="New redirect"
        description="Visitors and search engines asking for the old path are sent to the new one."
      />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <RedirectForm />
      </div>
    </>
  );
}
