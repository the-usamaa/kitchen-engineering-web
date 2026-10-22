import "server-only";

import { env } from "@/config/env";

/** False until Resend is set up; callers can then offer a manual fallback. */
export function isEmailConfigured(): boolean {
  return Boolean(env.EMAIL_API_KEY && env.EMAIL_FROM);
}

type Email = { to: string; subject: string; text: string };

/**
 * Sends a plain-text transactional email through Resend's HTTP API. Callers pass
 * fixed subjects; `to` is a validated address, so headers cannot be injected.
 * Without EMAIL_API_KEY in development the message is logged instead.
 */
export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  if (!env.EMAIL_API_KEY || !env.EMAIL_FROM) {
    if (env.NODE_ENV === "production") {
      console.error("Email not sent: EMAIL_API_KEY / EMAIL_FROM are not configured");
      return false;
    }
    console.info(`[email:dev] to=${to} subject=${subject}\n${text}`);
    return true;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.EMAIL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject, text }),
    });
    if (!response.ok) {
      console.error("Email provider rejected message", response.status, await response.text());
    }
    return response.ok;
  } catch (error) {
    console.error("Email send failed", error);
    return false;
  }
}
