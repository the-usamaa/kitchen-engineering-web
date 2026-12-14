/**
 * Contact details taken from kitchenengineering.com.pk (Nov 2026). The public site reads
 * Settings → Contact first and falls back to these when a field is empty. Replace here or
 * fill in Settings; nothing else hard-codes a phone, address or email.
 */
export const PLACEHOLDER_CONTACT = {
  phoneDisplay: "+92 315 3000476",
  phoneTel: "+923153000476",
  whatsappNumber: "923153000476",
  email: "info@kitchenengineering.com.pk",
  location: "Plots 4 & 8, E, 98 Main Korangi Road, P&T Society, Sector 31-D, Korangi, Karachi",
} as const;

export const DEFAULT_WHATSAPP_MESSAGE = "Hi KE, I'm on your website.";

/** Logo for dark backgrounds, used when Settings has none. */
export const FALLBACK_LOGO = { src: "/brand/logo-light.png", width: 474, height: 120 } as const;
