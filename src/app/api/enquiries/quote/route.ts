import { and, eq, isNull } from "drizzle-orm";

import { env } from "@/config/env";
import { db } from "@/db/client";
import { consumeRateLimit } from "@/db/queries/rate-limits";
import { enquiries, products } from "@/db/schema";
import { readJsonBody } from "@/lib/site/read-body";
import { isSameOrigin } from "@/lib/auth/guards";
import { getRequestMeta } from "@/lib/auth/request";
import { notifyNewEnquiry } from "@/lib/email/notify";
import { verifyTurnstile } from "@/lib/site/turnstile";
import { customisationRequest, withCustomisation } from "@/lib/validation/customisation";
import { cleanReferrer } from "@/lib/validation/lead-click";
import { quoteRequestSchema } from "@/lib/validation/quote";
import { ENQUIRY_NEED_LABELS } from "@/lib/validation/enquiries";

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

/**
 * Public endpoint for the product quote popup. Same-origin only, validated with Zod,
 * limited per hashed IP, guarded by a honeypot and (when configured) Cloudflare Turnstile.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json(403, { ok: false, error: "Forbidden." });

  const body = await readJsonBody(request, 10_000);
  if (body === null) {
    return json(400, { ok: false, error: "Something went wrong. Please try again." });
  }
  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return json(422, { ok: false, error: "Please check the highlighted fields.", fields });
  }
  const data = parsed.data;

  const { ipHash } = await getRequestMeta();
  const { allowed } = await consumeRateLimit(`quote:${ipHash ?? "unknown"}`, 5, 60 * 60 * 1000);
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

  const product = await db.query.products.findFirst({
    columns: { id: true, title: true, sku: true },
    where: and(
      eq(products.id, data.productId),
      isNull(products.deletedAt),
      eq(products.status, "published"),
    ),
  });
  if (!product) return json(404, { ok: false, error: "This equipment is no longer available." });

  const referer = request.headers.get("referer");
  const sourcePage = cleanReferrer(referer ?? undefined) ?? env.NEXT_PUBLIC_SITE_URL;
  const note =
    data.message || `Quote request: ${product.title}${product.sku ? ` (${product.sku})` : ""}.`;
  const values = {
    type: "product" as const,
    name: data.name,
    email: null,
    phone: data.phone,
    company: data.business || null,
    city: data.city || null,
    message: withCustomisation(note, data),
    need: data.need,
    sourcePage,
    referrer: cleanReferrer(data.referrer),
    utmSource: data.utm?.source || null,
    utmMedium: data.utm?.medium || null,
    utmCampaign: data.utm?.campaign || null,
    productId: product.id,
    ipHash,
  };
  const [{ id }] = await db.insert(enquiries).values(values).$returningId();

  // Email failure must not lose the lead: it is already in the dashboard.
  await notifyNewEnquiry({
    id,
    ...values,
    need: ENQUIRY_NEED_LABELS[data.need],
    message: note,
    customisation: customisationRequest(data),
    productTitle: product.title,
  }).catch(() => false);

  return json(200, { ok: true });
}
