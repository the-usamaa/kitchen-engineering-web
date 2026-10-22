"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ADMIN_ROUTE_LABELS } from "@/config/admin-nav";

// Record ids in the URL read as "Edit"; the page heading names the record.
const humanize = (segment: string) =>
  /^\d+$/.test(segment)
    ? "Edit"
    : decodeURIComponent(segment)
        .replace(/-/g, " ")
        .replace(/^\w/, (c) => c.toUpperCase());

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean).slice(1);
  const crumbs = segments.map((segment, index) => {
    const href = `/admin/${segments.slice(0, index + 1).join("/")}`;
    return { href, label: ADMIN_ROUTE_LABELS[href] ?? humanize(segment) };
  });

  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-muted flex flex-wrap items-center gap-1.5 text-sm">
        <li>
          <Link href="/admin" className="hover:text-foreground">
            Dashboard
          </Link>
        </li>
        {crumbs.map((crumb, index) => (
          <li key={crumb.href} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className="text-foreground">
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="hover:text-foreground">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
