import { recordAudit } from "@/db/queries/audit";
import { exportLeadEvents } from "@/db/queries/leads";
import { leadEventFiltersFrom } from "@/lib/admin/lead-filters";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { toCsv } from "@/lib/utils/csv";
import { pktDateStamp } from "@/lib/utils/format";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const { filters } = leadEventFiltersFrom(new URL(request.url).searchParams);
  const rows = await exportLeadEvents(filters);
  const csv = toCsv(
    [
      "id",
      "clicked_at",
      "type",
      "product",
      "source_page",
      "referrer",
      "utm_source",
      "utm_medium",
      "utm_campaign",
    ],
    rows.map((r) => [
      r.id,
      r.createdAt,
      r.type,
      r.productTitle,
      r.sourcePage,
      r.referrer,
      r.utmSource,
      r.utmMedium,
      r.utmCampaign,
    ]),
  );
  await recordAudit({
    userId: auth.user.id,
    action: "export",
    entity: "lead_event",
    diff: { rows: rows.length },
  });

  const date = pktDateStamp();
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="whatsapp-and-calls-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
