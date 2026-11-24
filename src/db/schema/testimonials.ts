import { boolean, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

import { id, timestamps } from "./columns";
import { media } from "./media";

/** Client quotes shown in the homepage testimonials rail. Not a URL-bearing type: no slug or SEO. */
export const testimonials = mysqlTable("testimonials", {
  id: id(),
  quote: text().notNull(),
  name: varchar({ length: 120 }).notNull(),
  // Job title and business, e.g. "Owner, Cafe Rio · Karachi".
  role: varchar({ length: 160 }).notNull().default(""),
  // YouTube/Vimeo/Shorts link, or an .mp4 file (site path or https link). Shown as a reel card.
  videoUrl: text(),
  imageId: int().references(() => media.id, { onDelete: "set null" }),
  // Inactive rows stay in the dashboard but never reach the site.
  active: boolean().notNull().default(true),
  sortOrder: int().notNull().default(0),
  ...timestamps,
});
