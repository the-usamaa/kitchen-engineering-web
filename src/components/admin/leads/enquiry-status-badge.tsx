import type { EnquiryStatus } from "@/config/constants";
import { ENQUIRY_STATUS_LABELS } from "@/lib/validation/enquiries";

const STYLES: Record<EnquiryStatus, string> = {
  new: "bg-primary-surface text-primary ring-primary/20",
  read: "bg-surface-muted text-muted ring-border",
  replied: "bg-success-surface text-success ring-success/20",
  spam: "bg-danger-surface text-danger ring-danger/20",
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STYLES[status]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {ENQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
