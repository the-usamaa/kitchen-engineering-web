import type { EnquiryType } from "@/config/constants";

export type EnquiryForEmail = {
  id: number;
  type: EnquiryType;
  name: string;
  email: string | null;
  need?: string | null;
  /** Ticked on the contact and service-page forms; picks the service email. */
  services?: string[] | null;
  phone: string | null;
  company: string | null;
  city: string | null;
  message: string;
  /** What they asked to have customised; shown as its own block. */
  customisation?: string | null;
  sourcePage: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  productTitle: string | null;
};

const TYPE_LABELS: Record<EnquiryType, string> = {
  general: "General enquiry",
  product: "Equipment enquiry",
  b2b: "B2B / project enquiry",
};

/** Collapses whitespace and strips control characters so nothing can break the subject line. */
const oneLine = (value: string, max = 80) =>
  value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** Subject and plain-text body for the "new enquiry" email to the business. */
export function buildEnquiryNotification(e: EnquiryForEmail, adminUrl: string) {
  const subject = oneLine(
    `New ${TYPE_LABELS[e.type].toLowerCase()} from ${e.name}${e.productTitle ? ` – ${e.productTitle}` : ""}`,
    150,
  );
  const campaign = [e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ");
  const lines = [
    `${TYPE_LABELS[e.type]} #${e.id}`,
    "",
    `Name:    ${oneLine(e.name)}`,
    `Email:   ${e.email ? oneLine(e.email, 254) : "-"}`,
    ...(e.need ? [`Needs:   ${oneLine(e.need)}`] : []),
    e.phone ? `Phone:   ${oneLine(e.phone, 40)}` : null,
    e.company ? `Company: ${oneLine(e.company)}` : null,
    e.city ? `City:    ${oneLine(e.city)}` : null,
    e.productTitle ? `Equipment: ${oneLine(e.productTitle, 160)}` : null,
    "",
    "Message:",
    e.message.trim(),
    "",
    "Where it came from:",
    `Page:     ${e.sourcePage ?? "unknown"}`,
    e.referrer ? `Referrer: ${e.referrer}` : null,
    campaign ? `Campaign: ${campaign}` : null,
    "",
    `Open in the dashboard: ${adminUrl}/admin/enquiries/${e.id}`,
  ];
  return { subject, text: lines.filter((l) => l !== null).join("\n") };
}
