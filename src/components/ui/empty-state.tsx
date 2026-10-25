import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-border bg-surface flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-14 text-center">
      <span
        aria-hidden
        className="bg-surface-muted mb-2 flex size-10 items-center justify-center rounded-full"
      >
        <span className="border-subtle size-4 rounded-sm border-[1.5px] border-dashed" />
      </span>
      <p className="font-medium">{title}</p>
      {description && <p className="text-muted max-w-md text-sm">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
