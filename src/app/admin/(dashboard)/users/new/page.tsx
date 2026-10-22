import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/page-header";
import { InviteUserForm } from "@/components/admin/users/invite-user-form";
import { EmptyState } from "@/components/ui/empty-state";
import { hasRole, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Invite user" };

export default async function InviteUserPage() {
  const me = await requireUser();
  if (!hasRole(me, ["admin"])) return <EmptyState title="You don't have access to users" />;
  return (
    <>
      <PageHeader
        title="Invite user"
        description="They get an email with a link to set their own password. Nobody else ever sees it."
      />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <InviteUserForm />
      </div>
    </>
  );
}
