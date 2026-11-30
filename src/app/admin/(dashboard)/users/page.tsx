import type { Metadata } from "next";
import Link from "next/link";

import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { UserStateBadge, userState } from "@/components/admin/users/user-state-badge";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { USER_ROLES } from "@/config/constants";
import { listUsers, type UserFilters } from "@/db/queries/users";
import { hasRole, requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

export const metadata: Metadata = { title: "Users" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const STATUSES = ["active", "invited", "inactive"] as const;
const ROLE_NAMES = { admin: "Admin", editor: "Editor" } as const;

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireUser();
  if (!hasRole(me, ["admin"])) {
    return (
      <EmptyState
        title="You don't have access to users"
        description="Ask an administrator to add or change a dashboard account."
      />
    );
  }

  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100) ?? "";
  const role = USER_ROLES.find((r) => r === one(params.role));
  const status: UserFilters["status"] = STATUSES.find((s) => s === one(params.status));
  const result = await listUsers({ q, role, status, page: pageParam(one(params.page)) });
  const filtered = Boolean(q || role || status);

  return (
    <>
      <PageHeader
        title="Users"
        description="People who can sign in to this dashboard. Admins manage users, settings and redirects; editors manage content and enquiries."
        actions={
          <Link
            href="/admin/users/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            Invite user
          </Link>
        }
      />
      {params.deleted === "1" && <Alert tone="success">User deleted.</Alert>}
      <ListFilters
        q={q}
        selects={[
          {
            name: "role",
            label: "Role",
            value: role ?? "",
            options: USER_ROLES.map((r) => ({ value: r, label: ROLE_NAMES[r] })),
          },
          {
            name: "status",
            label: "Status",
            value: status ?? "",
            options: [
              { value: "active", label: "Active" },
              { value: "invited", label: "Invited (never signed in)" },
              { value: "inactive", label: "Deactivated" },
            ],
          },
        ]}
        clearHref="/admin/users"
      />
      {result.items.length === 0 ? (
        <EmptyState title={filtered ? "No users match these filters" : "No users yet"} />
      ) : (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Role
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Last sign-in
                </th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((u) => (
                <tr
                  key={u.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {u.name}
                    </Link>
                    {u.id === me.id && <span className="text-muted ml-2 text-xs">You</span>}
                    <span className="text-muted block text-xs break-all">{u.email}</span>
                  </td>
                  <td className="text-muted px-4 py-3">{ROLE_NAMES[u.role]}</td>
                  <td className="px-4 py-3">
                    <UserStateBadge state={userState(u)} />
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}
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
        basePath="/admin/users"
        params={{ q, role, status }}
      />
    </>
  );
}
