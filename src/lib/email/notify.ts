import "server-only";

import { env } from "@/config/env";
import { getSettingForEdit } from "@/db/queries/settings";
import { buildEnquiryNotification, type EnquiryForEmail } from "./enquiry-notification";
import { sendEmail } from "./send";

/** Emails the business about a new enquiry. Called by the public enquiry form (Phase 5/6). */
export async function notifyNewEnquiry(enquiry: EnquiryForEmail): Promise<boolean> {
  const to = env.ENQUIRY_NOTIFY_TO ?? (await getSettingForEdit("contact")).email;
  const { subject, text } = buildEnquiryNotification(enquiry, env.NEXT_PUBLIC_SITE_URL);
  return sendEmail({ to, subject, text });
}
