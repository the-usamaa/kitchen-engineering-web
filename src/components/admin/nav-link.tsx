"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`block rounded-md px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-surface-muted text-foreground font-medium"
          : "text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {label}
    </Link>
  );
}
