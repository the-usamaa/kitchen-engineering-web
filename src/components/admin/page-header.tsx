import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="max-w-3xl min-w-0">
        <h1 className="flex items-center gap-3 text-xl font-semibold tracking-tight text-balance sm:text-2xl">
          <span aria-hidden className="marker mt-0.5" />
          {title}
        </h1>
        {description && (
          <p className="text-muted mt-1.5 text-sm text-pretty sm:pl-5">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
