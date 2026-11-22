import "server-only";

import { env } from "@/config/env";
import { getSettingForEdit } from "@/db/queries/settings";
import { resolveContact } from "@/lib/site/contact";
import { buildWhatsAppUrl } from "@/lib/site/whatsapp";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/config/site-contact";
import type { EnquiryForEmail } from "./enquiry-notification";
import { sendEmail } from "./send";
import { buildAdminEmail, buildConfirmationEmail } from "./templates";

/**
 * Emails after a new enquiry (called by the public enquiry endpoints):
 * 1. to the business, from the no-reply sender, with Reply-To set to the visitor so "Reply"
 *    answers them directly;
 * 2. to the visitor (only when they gave an email), from the business address, a thank-you
 *    with a copy of what they sent.
 * Returns whether the business email went out. The visitor copy never blocks or fails the form.
 */
export async function notifyNewEnquiry(enquiry: EnquiryForEmail): Promise<boolean> {
  const contactSettings = await getSettingForEdit("contact");
  const contact = resolveContact(contactSettings);
  const businessTo = env.ENQUIRY_NOTIFY_TO ?? contactSettings.email;
  const siteUrl = env.NEXT_PUBLIC_SITE_URL;

  const admin = buildAdminEmail(enquiry, siteUrl);
  const adminSent = sendEmail({
    to: businessTo,
    from: env.EMAIL_NOREPLY ?? env.EMAIL_FROM,
    subject: admin.subject,
    text: admin.text,
    html: admin.html,
    replyTo: admin.replyTo,
  });

  const visitorSent = enquiry.email
    ? (() => {
        const copy = buildConfirmationEmail(enquiry, {
          siteUrl,
          phoneDisplay: contact.phoneDisplay,
          phoneTel: contact.phoneTel,
          whatsappUrl: buildWhatsAppUrl(contact.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE),
          email: contactSettings.email,
        });
        return sendEmail({
          to: enquiry.email,
          subject: copy.subject,
          text: copy.text,
          html: copy.html,
          // Replies to the thank-you reach the business inbox.
          replyTo: businessTo,
        });
      })()
    : Promise.resolve(true);

  const [business] = await Promise.all([adminSent, visitorSent]);
  return business;
}
