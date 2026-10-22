import Link from "next/link";

import { ADMIN_NAV } from "@/config/admin-nav";
import type { SessionUser } from "@/db/queries/auth";
import { logoutAction } from "@/lib/auth/actions";
import { hasRole } from "@/lib/auth/session";
import { NavLink } from "./nav-link";

export function Sidebar({
  user,
  badges = {},
}: {
  user: SessionUser;
  badges?: Record<string, number>;
}) {
  const groups = ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasRole(user, item.roles)),
  })).filter((group) => group.items.length > 0);

  return (
    <nav aria-label="Admin" className="flex h-full flex-col gap-6 p-4">
      <Link href="/admin" className="px-3 text-base font-semibold">
        Kitchen Engineering
        <span className="text-muted block text-xs font-normal">Admin</span>
      </Link>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.heading} className="flex flex-col gap-1">
            <p className="text-muted px-3 text-xs font-medium tracking-wide uppercase">
              {group.heading}
            </p>
            {group.items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                badge={badges[item.href]}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="border-border flex flex-col gap-1 border-t pt-4">
        <p className="truncate px-3 text-sm font-medium">{user.name}</p>
        <p className="text-muted truncate px-3 text-xs">
          {user.email} · {user.role}
        </p>
        <NavLink href="/admin/account" label="Account" />
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-muted hover:bg-surface-muted hover:text-foreground w-full rounded-md px-3 py-2 text-left text-sm"
          >
            Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}
