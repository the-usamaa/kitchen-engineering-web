"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "./icons";

export function NavLink({
  href,
  label,
  icon,
  badge,
}: {
  href: string;
  label: string;
  icon?: IconName;
  badge?: number;
}) {
  const pathname = usePathname();
  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group/nav focus-visible:outline-accent relative flex min-h-9 items-center gap-3 rounded-sm px-3 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 ${
        active
          ? "bg-sidebar-active text-sidebar-foreground font-medium"
          : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
      }`}
    >
      {/* Active marker: a red square on the left edge, like a marked point on a drawing. */}
      <span
        aria-hidden
        className={`bg-accent absolute top-1/2 -left-3 size-2 -translate-y-1/2 transition-opacity duration-150 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      />
      {icon && (
        <Icon
          name={icon}
          className={`size-[18px] ${active ? "text-accent" : "text-sidebar-subtle group-hover/nav:text-sidebar-muted"}`}
        />
      )}
      <span className="flex-1 truncate">{label}</span>
      {badge ? (
        <span className="bg-accent tech-label min-w-5 rounded-sm px-1.5 text-center leading-5 font-semibold text-white tabular-nums">
          {badge}
          <span className="sr-only"> new</span>
        </span>
      ) : null}
    </Link>
  );
}
