/**
 * Checks outgoing email settings without sending anything unless asked:
 *   npm run email:check                      read the settings, connect and log in to the SMTP server
 *   npm run email:check -- --to you@x.com    also send both sample emails to that address
 */
import { env } from "@/config/env";
import { isEmailConfigured, verifySmtp, sendEmail } from "./send";
import { buildAdminEmail, buildConfirmationEmail } from "./templates";

const mask = (v?: string) => (v ? "set" : "NOT SET");

async function main() {
  console.log("SMTP_HOST      ", env.SMTP_HOST ?? "NOT SET");
  console.log("SMTP_PORT      ", env.SMTP_PORT);
  console.log("SMTP_USER      ", env.SMTP_USER ?? "NOT SET");
  console.log("SMTP_PASSWORD  ", mask(env.SMTP_PASSWORD));
  console.log("EMAIL_FROM     ", env.EMAIL_FROM ?? "NOT SET");
  console.log("EMAIL_NOREPLY  ", env.EMAIL_NOREPLY ?? "(not set: the alert uses EMAIL_FROM)");
  console.log(
    "ENQUIRY_NOTIFY_TO",
    env.ENQUIRY_NOTIFY_TO ?? "(not set: uses the Settings contact email)",
  );
  if (!isEmailConfigured()) {
    console.log("\nSMTP is not configured: emails are only printed to the server log.");
    process.exitCode = 1;
    return;
  }
  await verifySmtp();
  console.log("\nConnected and logged in to the SMTP server.");

  const to = process.argv.includes("--to") ? process.argv[process.argv.indexOf("--to") + 1] : null;
  if (!to) return;
  const sample = {
    id: 0,
    type: "product" as const,
    name: "Sample Visitor",
    email: to,
    need: "One machine",
    phone: "+92 300 0000000",
    company: null,
    city: "Karachi",
    message: "This is a test of the enquiry emails.\nPlease ignore.",
    sourcePage: "/email-check",
    referrer: null,
    utmSource: null,
    utmMedium: null,
    utmCampaign: null,
    productTitle: "Sample product",
  };
  const admin = buildAdminEmail(sample, env.NEXT_PUBLIC_SITE_URL);
  const a = await sendEmail({
    to,
    from: env.EMAIL_NOREPLY ?? env.EMAIL_FROM,
    subject: `[TEST] ${admin.subject}`,
    text: admin.text,
    html: admin.html,
    replyTo: admin.replyTo,
  });
  const copy = buildConfirmationEmail(sample, {
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    phoneDisplay: "+92 315 3000476",
    phoneTel: "+923153000476",
    whatsappUrl: "https://wa.me/923153000476",
    email: env.EMAIL_FROM ?? to,
  });
  const b = await sendEmail({
    to,
    subject: `[TEST] ${copy.subject}`,
    text: copy.text,
    html: copy.html,
  });
  console.log(`Admin sample sent: ${a}. Visitor sample sent: ${b}.`);
}

main().catch((error) => {
  console.error("SMTP check failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
