import type { EnquiryType } from "@/config/constants";

export type EnquiryForEmail = {
  id: number;
  type: EnquiryType;
  name: string;
  email: string | null;
  need?: string | null;
  /** Ticked on the contact and service-page forms; picks the service email. */
  services?: string[] | null;
  phone: string | null;
  company: string | null;
  city: string | null;
  message: string;
  /** What they asked to have customised; shown as its own block. */
  customisation?: string | null;
  sourcePage: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  productTitle: string | null;
};
