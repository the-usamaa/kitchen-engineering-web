import "server-only";

import { env } from "@/config/env";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Production on a real host. A local `next start` (localhost) may still run without keys. */
function isProduction() {
  if (process.env.NODE_ENV !== "production") return false;
  const host = new URL(env.NEXT_PUBLIC_SITE_URL).hostname;
  return !["localhost", "127.0.0.1", "[::1]"].includes(host) && !host.endsWith(".localhost");
}

/**
 * Checks a Turnstile token with Cloudflare. Without TURNSTILE_SECRET_KEY (local development)
 * the check is skipped, but in production without the secret every submission is refused
 * (fail closed, so a missing env var cannot silently switch spam protection off); honeypot and rate limits still apply.
 */
export async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return !isProduction();
  if (!token) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
