import { NextResponse } from "next/server";

import { consumeRateLimit } from "@/db/queries/rate-limits";
import { searchCatalogue } from "@/db/queries/public/catalogue";
import { getPublicMedia } from "@/db/queries/public/media";
import { getRequestMeta } from "@/lib/auth/request";
import { queryParam } from "@/lib/site/listing-url";

const LIMIT = 6;

/** Quick header search: a few matching products. Read-only, rate-limited per IP, never cached. */
export async function GET(request: Request) {
  const q = queryParam(new URL(request.url).searchParams.get("q") ?? "");
  if (q.length < 2) return NextResponse.json({ items: [] });

  const { ipHash } = await getRequestMeta();
  const { allowed } = await consumeRateLimit(`search:${ipHash ?? "unknown"}`, 120, 10 * 60 * 1000);
  if (!allowed) return NextResponse.json({ items: [] }, { status: 429 });

  const { items, total } = await searchCatalogue({ text: q });
  const top = items.slice(0, LIMIT);
  const media = await getPublicMedia(top.map((p) => p.imageId));
  return NextResponse.json(
    {
      total,
      items: top.map((p) => ({
        title: p.title,
        href: p.path,
        category: p.category.name,
        image: p.imageId ? (media[p.imageId]?.url ?? null) : null,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
