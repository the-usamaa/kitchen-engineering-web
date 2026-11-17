/** Pakistani numbers for wa.me: digits only, leading 0 → 92; null when too short to dial. */
export function whatsappDigits(number: string | null | undefined): string | null {
  const digits = number?.replace(/\D/g, "") ?? "";
  if (digits.length < 10) return null;
  return digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
}

/** Fills the Settings → WhatsApp template; `{title}` and `{url}` may appear more than once. */
export function fillWhatsAppTemplate(
  template: string,
  vars: { title: string; url: string },
): string {
  return template.replaceAll("{title}", vars.title).replaceAll("{url}", vars.url);
}

/** Click-to-chat link, or null when no usable number is set (callers link to Contact instead). */
export function buildWhatsAppUrl(
  number: string | null | undefined,
  message: string,
): string | null {
  const digits = whatsappDigits(number);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}
