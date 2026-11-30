import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { ResetPasswordButton } from "@/components/admin/users/reset-password-button";
import { UserEditForm } from "@/components/admin/users/user-edit-form";
import { UserStateBadge, userState } from "@/components/admin/users/user-state-badge";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getUserForAdmin } from "@/db/queries/users";
import { deleteUserAction } from "@/lib/admin/user-actions";
import { hasRole, requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Edit user" };

export default async function EditUserPage({
  params,
  searchParams,
}: PageProps<"/admin/users/[id]">) {
  const me = await requireUser();
  if (!hasRole(me, ["admin"])) return <EmptyState title="You don't have access to users" />;

  const id = Number((await params).id);
  const user = Number.isInteger(id) ? await getUserForAdmin(id) : undefined;
  if (!user) notFound();
  const state = userState(user);
  const isMe = user.id === me.id;

  return (
    <>
      <PageHeader
        title={user.name}
        description={user.email}
        actions={<UserStateBadge state={state} />}
      />
      {(await searchParams).invited === "1" && (
        <Alert tone="success">Invite sent to {user.email}.</Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="border-border bg-surface rounded-lg border p-5 sm:p-6">
          {/* key: remount with the saved values after router.refresh() */}
          <UserEditForm
            key={`${user.name}|${user.role}|${user.active}`}
            id={user.id}
            values={{ name: user.name, role: user.role, active: user.active }}
          />
        </div>
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-3 font-semibold">Account</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Added</dt>
              <dd>{formatDateTime(user.createdAt)}</dd>
              <dt className="text-muted">Last sign-in</dt>
              <dd>{user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"}</dd>
            </dl>
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">Password</h2>
            {isMe ? (
              <p className="text-muted text-sm">
                Change your own password from your{" "}
                <Link href="/admin/account" className="text-primary hover:underline">
                  Account
                </Link>{" "}
                page.
              </p>
            ) : user.active ? (
              <>
                <p className="text-muted mb-3 text-sm">
                  {state === "invited"
                    ? "They haven't set a password yet. Send a fresh invite if the link expired."
                    : "Signs them out everywhere and emails a link to choose a new password."}
                </p>
                <ResetPasswordButton id={user.id} name={user.name} invited={state === "invited"} />
              </>
            ) : (
              <p className="text-muted text-sm">Reactivate this user to send a reset link.</p>
            )}
          </Card>
          {!isMe && (
            <Card>
              <h2 className="mb-2 font-semibold">Delete user</h2>
              <p className="text-muted mb-3 text-sm">
                Removes them from the dashboard for good. To block access for a while, deactivate
                them instead.
              </p>
              <ConfirmDeleteButton
                action={deleteUserAction.bind(null, user.id)}
                title={`Delete ${user.name}?`}
                description={`${user.email} is signed out everywhere and can't sign in again. Past changes keep their name, and the address can be invited again. This can't be undone.`}
                triggerLabel="Delete user"
                confirmLabel="Delete user"
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
