import "server-only";

import nodemailer, { type Transporter } from "nodemailer";

import { env } from "@/config/env";

/** False until SMTP is set up; callers can then offer a manual fallback. */
export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.EMAIL_FROM);
}

type Email = { to: string; subject: string; text: string };

let transport: Transporter | undefined;
function smtp(): Transporter {
  transport ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    // 465 is TLS from the first byte; on 587 refuse to send unless STARTTLS succeeds.
    secure: env.SMTP_PORT === 465,
    requireTLS: env.SMTP_PORT === 587,
    auth: { user: env.SMTP_USER!, pass: env.SMTP_PASSWORD! },
    // Fail a send in seconds rather than hold the request open on a stuck server.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return transport;
}

/**
 * Sends a plain-text transactional email over SMTP (Hostinger Email in production).
 * Callers pass fixed subjects; `to` is a validated address, so headers cannot be injected.
 * Without SMTP settings in development the message is logged instead.
 */
export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  if (!isEmailConfigured()) {
    if (env.NODE_ENV === "production") {
      console.error("Email not sent: SMTP_HOST / SMTP_USER / SMTP_PASSWORD / EMAIL_FROM not set");
      return false;
    }
    console.info(`[email:dev] to=${to} subject=${subject}\n${text}`);
    return true;
  }

  try {
    const info = await smtp().sendMail({ from: env.EMAIL_FROM, to, subject, text });
    if (info.rejected?.length) {
      console.error("SMTP server rejected the recipient", info.response);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Email send failed", error);
    return false;
  }
}
