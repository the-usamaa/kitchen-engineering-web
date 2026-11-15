import Link from "next/link";
import type { ReactNode } from "react";

import { JsonLd } from "./json-ld";

type Crumb = { name: string; path: string };

/**
 * Bare rendering of public data until the Phase 6 templates exist: proves each route
 * reads the right published content, and ships its structured data. Not designed.
 */
export function StubPage({
  heading,
  intro,
  breadcrumbs,
  links,
  jsonLd,
  children,
}: {
  heading: string;
  intro?: string | null;
  breadcrumbs?: Crumb[];
  links?: { label: string; href: string }[];
  jsonLd: (Record<string, unknown> | null | undefined)[];
  children?: ReactNode;
}) {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-10">
      {breadcrumbs && breadcrumbs.length > 1 && (
        <nav aria-label="Breadcrumb" className="text-muted text-sm">
          <ol className="flex flex-wrap gap-1">
            {breadcrumbs.map((crumb, index) => (
              <li key={crumb.path}>
                {index > 0 && <span aria-hidden="true">› </span>}
                {index === breadcrumbs.length - 1 ? (
                  <span aria-current="page">{crumb.name}</span>
                ) : (
                  <Link href={crumb.path} className="hover:underline">
                    {crumb.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <h1 className="text-2xl font-semibold">{heading}</h1>
      {intro && <p className="text-foreground/70">{intro}</p>}
      {children}
      {links && links.length > 0 && (
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-primary hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <JsonLd nodes={jsonLd} />
    </main>
  );
}
