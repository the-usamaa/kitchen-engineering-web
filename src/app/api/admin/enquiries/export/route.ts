import { recordAudit } from "@/db/queries/audit";
import { exportEnquiries } from "@/db/queries/leads";
import { enquiryFiltersFrom } from "@/lib/admin/lead-filters";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { toCsv } from "@/lib/utils/csv";
import { pktDateStamp } from "@/lib/utils/format";

/** CSV of the enquiries matching the list filters (same query parameters). */
export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const { filters } = enquiryFiltersFrom(new URL(request.url).searchParams);
  const rows = await exportEnquiries(filters);
  const csv = toCsv(
    [
      "id",
      "received_at",
      "status",
      "type",
      "name",
      "email",
      "phone",
      "company",
      "city",
      "product",
      "message",
      "source_page",
      "referrer",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "notes",
    ],
    rows.map((r) => [
      r.id,
      r.createdAt,
      r.status,
      r.type,
      r.name,
      r.email,
      r.phone,
      r.company,
      r.city,
      r.productTitle,
      r.message,
      r.sourcePage,
      r.referrer,
      r.utmSource,
      r.utmMedium,
      r.utmCampaign,
      r.notes,
    ]),
  );
  // Exports contain personal data, so who downloaded what is recorded (docs/04).
  await recordAudit({
    userId: auth.user.id,
    action: "export",
    entity: "enquiry",
    diff: { rows: rows.length },
  });

  const date = pktDateStamp();
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
