import type { EnquiryStatus } from "@/config/constants";
import { ENQUIRY_STATUS_LABELS } from "@/lib/validation/enquiries";

const STYLES: Record<EnquiryStatus, string> = {
  new: "bg-primary text-primary-foreground",
  read: "bg-surface-muted text-muted",
  replied: "bg-success-surface text-success",
  spam: "bg-danger-surface text-danger",
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {ENQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
