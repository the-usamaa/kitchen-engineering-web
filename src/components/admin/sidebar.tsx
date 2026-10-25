import Link from "next/link";

import { ADMIN_NAV } from "@/config/admin-nav";
import type { SessionUser } from "@/db/queries/auth";
import { logoutAction } from "@/lib/auth/actions";
import { hasRole } from "@/lib/auth/session";
import { Icon } from "./icons";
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

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <nav aria-label="Admin" className="bg-sidebar flex h-full flex-col">
      <Link
        href="/admin"
        className="focus-visible:outline-accent flex items-center gap-3 px-5 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <BrandMark />
        <span className="flex flex-col leading-tight">
          <span className="text-sidebar-foreground text-sm font-semibold tracking-tight">
            Kitchen Engineering
          </span>
          <span className="text-sidebar-subtle text-xs">Admin console</span>
        </span>
      </Link>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pt-2 pb-4">
        {groups.map((group) => (
          <div key={group.heading} className="flex flex-col gap-0.5">
            <p className="text-sidebar-subtle px-3 pb-1.5 text-[11px] font-medium tracking-[0.08em] uppercase">
              {group.heading}
            </p>
            {group.items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                badge={badges[item.href]}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="border-sidebar-border flex flex-col gap-1 border-t px-3 py-3">
        <div className="flex items-center gap-3 px-3 py-2">
          <span
            aria-hidden
            className="bg-sidebar-active text-sidebar-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
          >
            {initials || "?"}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="text-sidebar-foreground block truncate text-sm font-medium">
              {user.name}
            </span>
            <span className="text-sidebar-subtle block truncate text-xs">
              {user.email} · <span className="capitalize">{user.role}</span>
            </span>
          </span>
        </div>
        <NavLink href="/admin/account" label="Account" icon="account" />
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground focus-visible:outline-accent flex min-h-9 w-full items-center gap-3 rounded-md px-3 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2"
          >
            <Icon name="logout" className="text-sidebar-subtle size-[18px]" />
            Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}

/** Placeholder monogram until the brand guidelines supply a logo. */
export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`bg-accent flex shrink-0 items-center justify-center rounded-md text-[13px] font-bold tracking-tight text-white ${className}`}
    >
      KE
    </span>
  );
}
