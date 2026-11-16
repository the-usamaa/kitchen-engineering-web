import { index, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

import {
  ENQUIRY_NEEDS,
  ENQUIRY_STATUSES,
  ENQUIRY_TYPES,
  LEAD_EVENT_TYPES,
} from "@/config/constants";
import { products } from "./catalogue";
import { enumColumn, hashColumn, id, timestamps } from "./columns";

/** Where a lead came from: the page it was sent from plus first-touch campaign data. */
const attribution = {
  sourcePage: varchar({ length: 500 }),
  referrer: text(),
  utmSource: text(),
  utmMedium: text(),
  utmCampaign: text(),
  productId: int().references(() => products.id, { onDelete: "set null" }),
  ipHash: hashColumn(),
};

export const enquiries = mysqlTable(
  "enquiries",
  {
    id: id(),
    type: enumColumn(ENQUIRY_TYPES).notNull().default("general"),
    name: text().notNull(),
    // Optional: the product quote popup asks for a phone number only.
    email: varchar({ length: 254 }),
    phone: text(),
    company: text(),
    city: text(),
    message: text().notNull(),
    // What the visitor needs (product quote popup); null for other forms.
    need: enumColumn(ENQUIRY_NEEDS),
    status: enumColumn(ENQUIRY_STATUSES).notNull().default("new"),
    // Internal staff note; never shown publicly.
    notes: text(),
    ...attribution,
    ...timestamps,
  },
  (t) => [
    index("enquiries_status_created_idx").on(t.status, t.createdAt),
    index("enquiries_product_id_idx").on(t.productId),
    index("enquiries_ip_hash_idx").on(t.ipHash),
  ],
);

/** Clicks on WhatsApp/phone/email links — the only trace of leads that leave the site. */
export const leadEvents = mysqlTable(
  "lead_events",
  {
    id: id(),
    type: enumColumn(LEAD_EVENT_TYPES).notNull(),
    ...attribution,
    ...timestamps,
  },
  (t) => [
    index("lead_events_type_created_idx").on(t.type, t.createdAt),
    index("lead_events_product_id_idx").on(t.productId),
  ],
);
