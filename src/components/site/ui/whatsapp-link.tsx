"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { buildWhatsAppUrl } from "@/lib/site/whatsapp";

/**
 * Click-to-chat link with a prefilled message. Falls back to a plain link (default /contact)
 * when no usable number is set, and logs the click through the lead beacon.
 */
export function WhatsAppLink({
  number,
  message,
  productId,
  fallbackHref = "/contact",
  className,
  ariaLabel,
  id,
  children,
}: {
  number: string | null | undefined;
  message: string;
  productId?: number;
  fallbackHref?: string;
  className?: string;
  ariaLabel?: string;
  id?: string;
  children: ReactNode;
}) {
  const path = usePathname();
  const url = buildWhatsAppUrl(number, message);
  if (!url) {
    return (
      <Link id={id} href={fallbackHref} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <a
      id={id}
      href={url}
      target="_blank"
      rel="noopener"
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        try {
          const body = JSON.stringify({
            type: "whatsapp_click",
            path,
            ...(productId ? { productId } : {}),
          });
          navigator.sendBeacon?.(
            "/api/leads/click",
            new Blob([body], { type: "application/json" }),
          );
        } catch {
          /* tracking must never block the chat opening */
        }
      }}
    >
      {children}
    </a>
  );
}
