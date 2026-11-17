import { DEFAULT_WHATSAPP_MESSAGE, PLACEHOLDER_CONTACT } from "@/config/site-contact";
import { whatsappDigits } from "./whatsapp";

type ContactSettings = {
  email: string;
  phone: string;
  whatsappNumber: string;
  city: string;
  country: string;
};

/** Contact details for display and links: Settings when filled in, placeholders otherwise. */
export function resolveContact(contact: Partial<ContactSettings> | null | undefined) {
  const phone = contact?.phone?.trim() || "";
  const tel = phone.replace(/[^\d+]/g, "");
  const place = [contact?.city, contact?.country].filter(Boolean).join(", ");
  return {
    phoneDisplay: phone || PLACEHOLDER_CONTACT.phoneDisplay,
    phoneTel: tel || PLACEHOLDER_CONTACT.phoneTel,
    whatsappNumber: whatsappDigits(contact?.whatsappNumber) ?? PLACEHOLDER_CONTACT.whatsappNumber,
    email: contact?.email?.trim() || PLACEHOLDER_CONTACT.email,
    location: place || PLACEHOLDER_CONTACT.location,
  };
}

export type ResolvedContact = ReturnType<typeof resolveContact>;
export { DEFAULT_WHATSAPP_MESSAGE };
