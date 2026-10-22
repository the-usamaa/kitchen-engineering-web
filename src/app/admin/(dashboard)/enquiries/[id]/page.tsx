import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EnquiryAdminForm } from "@/components/admin/leads/enquiry-admin-form";
import { EnquiryStatusBadge } from "@/components/admin/leads/enquiry-status-badge";
import { MarkReadOnOpen } from "@/components/admin/leads/mark-read-on-open";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/ui/card";
import { getEnquiry } from "@/db/queries/leads";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";
import { ENQUIRY_TYPE_LABELS } from "@/lib/validation/enquiries";

export const metadata: Metadata = { title: "Enquiry" };

/** Pakistani numbers for wa.me: digits only, leading 0 → 92. */
function whatsappNumber(phone: string | null): string | null {
  const digits = phone?.replace(/\D/g, "") ?? "";
  if (digits.length < 10) return null;
  return digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
}

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await getEnquiry(id) : undefined;
  if (!row) notFound();
  const e = row.enquiry;
  const wa = whatsappNumber(e.phone);
  const campaign = [e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ");

  return (
    <>
      {e.status === "new" && <MarkReadOnOpen id={e.id} />}
      <PageHeader
        title={e.name}
        description={`${ENQUIRY_TYPE_LABELS[e.type]} · received ${formatDateTime(e.createdAt)}`}
        actions={<EnquiryStatusBadge status={e.status} />}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-3 font-semibold">Message</h2>
            <p className="text-sm whitespace-pre-wrap">{e.message}</p>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Contact</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Email</dt>
              <dd className="break-all">{e.email}</dd>
              {e.phone && (
                <>
                  <dt className="text-muted">Phone</dt>
                  <dd>{e.phone}</dd>
                </>
              )}
              {e.company && (
                <>
                  <dt className="text-muted">Company</dt>
                  <dd>{e.company}</dd>
                </>
              )}
              {e.city && (
                <>
                  <dt className="text-muted">City</dt>
                  <dd>{e.city}</dd>
                </>
              )}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent("Re: your enquiry to Kitchen Engineering")}`}
                className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
              >
                Reply by email
              </a>
              {wa && (
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-border bg-surface hover:bg-surface-muted inline-flex min-h-10 items-center rounded-md border px-4 text-sm font-medium"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Where it came from</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Page</dt>
              <dd className="break-all">{e.sourcePage ?? "Unknown"}</dd>
              {row.productTitle && (
                <>
                  <dt className="text-muted">Product</dt>
                  <dd>
                    <Link
                      href={`/admin/products/${e.productId}`}
                      className="text-primary hover:underline"
                    >
                      {row.productTitle}
                    </Link>
                  </dd>
                </>
              )}
              <dt className="text-muted">Referrer</dt>
              <dd className="break-all">{e.referrer ?? "Direct / unknown"}</dd>
              <dt className="text-muted">Campaign</dt>
              <dd>{campaign || "None"}</dd>
            </dl>
          </Card>
        </div>
        <Card className="self-start">
          <h2 className="mb-4 font-semibold">Follow-up</h2>
          <EnquiryAdminForm
            id={e.id}
            values={{ status: e.status === "new" ? "read" : e.status, notes: e.notes ?? "" }}
          />
        </Card>
      </div>
    </>
  );
}
