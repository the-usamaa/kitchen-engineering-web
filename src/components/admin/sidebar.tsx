import Image from "next/image";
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
        className="focus-visible:outline-accent border-sidebar-border mx-3 mt-4 mb-2 flex flex-col gap-3 border-b px-2 pb-4 focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <Image
          src="/brand/logo-light.png"
          alt="Kitchen Engineering"
          width={474}
          height={120}
          className="h-9 w-auto self-start"
          priority
        />
        <span className="tech-label text-sidebar-subtle flex items-center gap-2">
          <span aria-hidden className="marker" />
          KE / Admin console
        </span>
      </Link>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pt-2 pb-4">
        {groups.map((group) => (
          <div key={group.heading} className="flex flex-col gap-0.5">
            <p className="tech-label text-sidebar-subtle px-3 pb-1.5">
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
            className="border-sidebar-border bg-sidebar-active text-sidebar-foreground tech-label flex size-8 shrink-0 items-center justify-center border text-xs"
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

/** The logo mark (supplied file, never redrawn): sidebar top bar on mobile, auth screens. */
export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <Image
      aria-hidden
      alt=""
      src="/brand/mark.png"
      width={141}
      height={120}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
