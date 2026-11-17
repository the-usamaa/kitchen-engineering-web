import { z } from "zod";

import { ENQUIRY_STATUSES } from "@/config/constants";
import { m } from "@/lib/forms/meta";

export const ENQUIRY_STATUS_LABELS = {
  new: "New",
  read: "Read",
  replied: "Replied",
  spam: "Spam",
} as const;
export const ENQUIRY_TYPE_LABELS = {
  general: "General",
  product: "Equipment",
  b2b: "B2B / project",
} as const;

export const ENQUIRY_NEED_LABELS = {
  product: "This equipment",
  several: "Several pieces",
  kitchen: "Full kitchen build",
} as const;

export const enquiryAdminSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).meta(m("Status", { optionLabels: ENQUIRY_STATUS_LABELS })),
  notes: z
    .string()
    .trim()
    .max(4000)
    .meta(m("Internal notes", { widget: "textarea", help: "Only visible in the dashboard." })),
});
