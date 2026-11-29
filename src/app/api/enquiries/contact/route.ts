import { env } from "@/config/env";
import { db } from "@/db/client";
import { consumeRateLimit } from "@/db/queries/rate-limits";
import { enquiries } from "@/db/schema";
import { readJsonBody } from "@/lib/site/read-body";
import { isSameOrigin } from "@/lib/auth/guards";
import { getRequestMeta } from "@/lib/auth/request";
import { notifyNewEnquiry } from "@/lib/email/notify";
import { verifyTurnstile } from "@/lib/site/turnstile";
import { contactRequestSchema } from "@/lib/validation/contact";
import { cleanReferrer } from "@/lib/validation/lead-click";

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

/**
 * Public endpoint for the Contact page form and the kitchen-setup brief. Same-origin only,
 * validated with Zod, limited per hashed IP, guarded by a honeypot and (when configured)
 * Cloudflare Turnstile. Stored in the dashboard first; the notification email can fail.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json(403, { ok: false, error: "Forbidden." });

  const body = await readJsonBody(request, 10_000);
  if (body === null) {
    return json(400, { ok: false, error: "Something went wrong. Please try again." });
  }
  const parsed = contactRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return json(422, { ok: false, error: "Please check the highlighted fields.", fields });
  }
  const data = parsed.data;

  const { ipHash } = await getRequestMeta();
  const { allowed } = await consumeRateLimit(`contact:${ipHash ?? "unknown"}`, 5, 60 * 60 * 1000);
  if (!allowed) {
    return json(429, {
      ok: false,
      error: "Too many requests from this connection. Please WhatsApp or call us instead.",
    });
  }

  // Bots that fill the honeypot get a normal-looking success and nothing is stored.
  if (data.website) return json(200, { ok: true });
  if (!(await verifyTurnstile(data.turnstileToken))) {
    return json(400, { ok: false, error: "The spam check didn't pass. Please try again." });
  }

  const sourcePage =
    cleanReferrer(request.headers.get("referer") ?? undefined) ?? env.NEXT_PUBLIC_SITE_URL;
  const values = {
    type: data.kind,
    name: data.name,
    email: data.email || null,
    phone: data.phone,
    company: data.business || null,
    city: data.city || null,
    // No column of its own: the ticked services lead the stored message.
    message: `Services: ${data.services.join(", ")}\n\n${data.message}`,
    need: null,
    sourcePage,
    referrer: cleanReferrer(data.referrer),
    utmSource: data.utm?.source || null,
    utmMedium: data.utm?.medium || null,
    utmCampaign: data.utm?.campaign || null,
    ipHash,
  };
  const [{ id }] = await db.insert(enquiries).values(values).$returningId();

  // Email failure must not lose the lead: it is already in the dashboard.
  await notifyNewEnquiry({
    id,
    ...values,
    need: null,
    services: data.services,
    message: data.message,
    productTitle: null,
  }).catch(() => false);

  return json(200, { ok: true });
}
