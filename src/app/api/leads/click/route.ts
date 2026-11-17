import { and, eq, isNull } from "drizzle-orm";

import { env } from "@/config/env";
import { db } from "@/db/client";
import { insertLeadEvent } from "@/db/queries/leads";
import { consumeRateLimit } from "@/db/queries/rate-limits";
import { products } from "@/db/schema";
import { isSameOrigin } from "@/lib/auth/guards";
import { readJsonBody } from "@/lib/site/read-body";
import { getRequestMeta } from "@/lib/auth/request";
import { cleanReferrer, leadClickSchema } from "@/lib/validation/lead-click";

const noContent = () => new Response(null, { status: 204 });

/**
 * Public beacon for WhatsApp / phone / email link clicks (navigator.sendBeacon or fetch
 * with keepalive). No personal data is accepted; abuse is limited by same-origin checks
 * and a per-IP rate limit. Rejections still answer 204 so the beacon never retries.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });

  const body = await readJsonBody(request, 4000);
  if (body === null) return new Response(null, { status: 400 });
  const parsed = leadClickSchema.safeParse(body);
  if (!parsed.success) return new Response(null, { status: 400 });

  const { ipHash } = await getRequestMeta();
  const { allowed } = await consumeRateLimit(
    `lead-click:${ipHash ?? "unknown"}`,
    60,
    60 * 60 * 1000,
  );
  if (!allowed) return noContent();

  const { type, path, productId, referrer, utm } = parsed.data;
  // Ids from the client are never trusted: keep it only if the product is live.
  const product = productId
    ? await db.query.products.findFirst({
        columns: { id: true },
        where: and(
          eq(products.id, productId),
          isNull(products.deletedAt),
          eq(products.status, "published"),
        ),
      })
    : undefined;

  await insertLeadEvent({
    type,
    sourcePage: `${env.NEXT_PUBLIC_SITE_URL}${path}`,
    productId: product?.id ?? null,
    referrer: cleanReferrer(referrer),
    utmSource: utm?.source || null,
    utmMedium: utm?.medium || null,
    utmCampaign: utm?.campaign || null,
    ipHash,
  });
  return noContent();
}
