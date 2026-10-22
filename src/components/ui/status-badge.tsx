import type { ContentStatus } from "@/config/constants";

const STYLES: Record<ContentStatus, string> = {
  published: "bg-success-surface text-success",
  draft: "bg-surface-muted text-muted",
  scheduled: "bg-surface-muted text-primary",
  archived: "bg-surface-muted text-muted line-through",
};

const LABELS: Record<ContentStatus, string> = {
  published: "Published",
  draft: "Draft",
  scheduled: "Scheduled",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  );
}
