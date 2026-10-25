import type { ContentStatus } from "@/config/constants";

const STYLES: Record<ContentStatus, string> = {
  published: "bg-success-surface text-success ring-success/20",
  draft: "bg-surface-muted text-muted ring-border",
  scheduled: "bg-primary-surface text-primary ring-primary/20",
  archived: "bg-surface-muted text-subtle ring-border",
};

const LABELS: Record<ContentStatus, string> = {
  published: "Published",
  draft: "Draft",
  scheduled: "Scheduled",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STYLES[status]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {LABELS[status]}
    </span>
  );
}
