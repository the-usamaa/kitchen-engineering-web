"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, label, badge }: { href: string; label: string; badge?: number }) {
  const pathname = usePathname();
  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-surface-muted text-foreground font-medium"
          : "text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {label}
      {badge ? (
        <span className="bg-primary text-primary-foreground rounded-full px-2 text-xs font-medium tabular-nums">
          {badge}
          <span className="sr-only"> new</span>
        </span>
      ) : null}
    </Link>
  );
}
