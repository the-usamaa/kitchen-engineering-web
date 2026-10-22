"use client";

import { useWatch } from "react-hook-form";

import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { formatPriceRange } from "@/lib/content/price";
import { productContentSchema } from "@/lib/validation/catalogue";

const shape = productContentSchema.shape;

/** Price display + range (only when shown), availability, and the call-to-action buttons. */
export function PricingPanel() {
  const [priceDisplay, priceMin, priceMax, ctaMode] = useWatch({
    name: ["content.priceDisplay", "content.priceMin", "content.priceMax", "content.ctaMode"],
  }) as [string, number | null, number | null, string];

  return (
    <div className="flex flex-col gap-5">
      <FieldRenderer name="content.priceDisplay" schema={shape.priceDisplay} />
      {priceDisplay === "range" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer name="content.priceMin" schema={shape.priceMin} />
            <FieldRenderer name="content.priceMax" schema={shape.priceMax} />
          </div>
          <p className="text-muted text-sm" aria-live="polite">
            Shown as:{" "}
            <strong className="text-foreground">
              {formatPriceRange(priceMin, priceMax) ?? "—"}
            </strong>
            , with an enquiry button for an exact quote.
          </p>
        </>
      )}
      {priceDisplay === "on_request" && (
        <p className="text-muted text-sm">Shown as “Price on request”, with an enquiry button.</p>
      )}
      <FieldRenderer name="content.availability" schema={shape.availability} />
      <FieldRenderer name="content.ctaMode" schema={shape.ctaMode} />
      {ctaMode === "buy_link" && (
        <FieldRenderer name="content.externalUrl" schema={shape.externalUrl} />
      )}
      {(ctaMode === "whatsapp" || ctaMode === "enquiry_and_whatsapp") && (
        <p className="text-muted text-xs">
          The WhatsApp message is prefilled with this product&apos;s name and link (Settings →
          WhatsApp).
        </p>
      )}
    </div>
  );
}
