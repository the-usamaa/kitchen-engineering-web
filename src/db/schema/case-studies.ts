import {
  boolean,
  index,
  int,
  mediumtext,
  mysqlTable,
  text,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

import type { Chapter, Metric } from "@/lib/validation/case-study";
import { contentColumns, dateTime, id, jsonList, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const caseStudies = mysqlTable(
  "case_studies",
  {
    id: id(),
    title: text().notNull(),
    ...contentColumns,
    clientName: text(),
    clientLogoId: int().references(() => media.id, { onDelete: "set null" }),
    industry: text(),
    location: text(),
    summary: text(),
    // Rich text: up to 50k characters, which can exceed TEXT's 64 KB in utf8mb4.
    challenge: mediumtext(),
    solution: mediumtext(),
    results: mediumtext(),
    metrics: jsonList<Metric>(),
    servicesProvided: jsonList<string>(),
    projectDate: dateTime(),
    duration: text(),
    featuredImageId: int().references(() => media.id, { onDelete: "set null" }),
    chapters: jsonList<Chapter>(),
    beforeImageId: int().references(() => media.id, { onDelete: "set null" }),
    afterImageId: int().references(() => media.id, { onDelete: "set null" }),
    galleryIds: jsonList<number>(),
    testimonialQuote: text(),
    testimonialAuthor: text(),
    testimonialRole: text(),
    // Optional video: a YouTube or Vimeo link, or a direct .mp4 link. The quote stays as the text.
    testimonialVideoUrl: text(),
    // Poster for the video, or a portrait of the person quoted.
    testimonialImageId: int().references(() => media.id, { onDelete: "set null" }),
    relatedCaseStudyIds: jsonList<number>(),
    featured: boolean().notNull().default(false),
    sortOrder: int().notNull().default(0),
    authorId: int().references(() => users.id, { onDelete: "set null" }),
    ...seoColumns(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("case_studies_slug_idx").on(t.slug),
    index("case_studies_status_published_idx").on(t.status, t.publishedAt),
    index("case_studies_featured_sort_idx").on(t.featured, t.sortOrder),
    index("case_studies_deleted_at_idx").on(t.deletedAt),
  ],
);
