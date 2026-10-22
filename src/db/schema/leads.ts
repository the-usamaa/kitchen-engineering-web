import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { ENQUIRY_STATUSES, ENQUIRY_TYPES, LEAD_EVENT_TYPES } from "@/config/constants";
import { products } from "./catalogue";
import { id, timestamps } from "./columns";

/** Where a lead came from: the page it was sent from plus first-touch campaign data. */
const attribution = {
  sourcePage: text(),
  referrer: text(),
  utmSource: text(),
  utmMedium: text(),
  utmCampaign: text(),
  productId: integer().references(() => products.id, { onDelete: "set null" }),
  ipHash: text(),
};

export const enquiries = sqliteTable(
  "enquiries",
  {
    id: id(),
    type: text({ enum: ENQUIRY_TYPES }).notNull().default("general"),
    name: text().notNull(),
    email: text().notNull(),
    phone: text(),
    company: text(),
    city: text(),
    message: text().notNull(),
    status: text({ enum: ENQUIRY_STATUSES }).notNull().default("new"),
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
export const leadEvents = sqliteTable(
  "lead_events",
  {
    id: id(),
    type: text({ enum: LEAD_EVENT_TYPES }).notNull(),
    ...attribution,
    ...timestamps,
  },
  (t) => [
    index("lead_events_type_created_idx").on(t.type, t.createdAt),
    index("lead_events_product_id_idx").on(t.productId),
  ],
);
