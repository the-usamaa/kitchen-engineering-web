"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { buildWhatsAppUrl } from "@/lib/site/whatsapp";

type WhatsAppLinkProps = {
  number: string | null | undefined;
  message: string;
  productId?: number;
  /** Used when no WhatsApp number is set in Settings. */
  fallbackHref?: string;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
};

/** Records the click with the lead beacon (no personal data; see /api/leads/click). */
function sendClick(productId?: number) {
  try {
    const body = JSON.stringify({ type: "whatsapp_click", path: location.pathname, productId });
    navigator.sendBeacon("/api/leads/click", new Blob([body], { type: "application/json" }));
  } catch {
    // Tracking never blocks the chat.
  }
}

export function WhatsAppLink({ number, message, productId, fallbackHref = "/contact", className, children, ...rest }: WhatsAppLinkProps) {
  const url = buildWhatsAppUrl(number, message);
  if (!url) {
    return (
      <Link href={fallbackHref} className={className} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener" className={className} aria-label={rest["aria-label"]} onClick={() => sendClick(productId)}>
      {children}
    </a>
  );
}
