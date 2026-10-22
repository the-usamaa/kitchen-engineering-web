import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import type { Metric } from "@/lib/validation/case-study";
import { contentColumns, id, timestamps } from "./columns";
import { media } from "./media";
import { seoColumns } from "./seo";
import { users } from "./users";

export const caseStudies = sqliteTable(
  "case_studies",
  {
    id: id(),
    title: text().notNull(),
    ...contentColumns,
    clientName: text(),
    clientLogoId: integer().references(() => media.id, { onDelete: "set null" }),
    industry: text(),
    location: text(),
    summary: text(),
    challenge: text(),
    solution: text(),
    results: text(),
    metrics: text({ mode: "json" }).$type<Metric[]>().notNull().default([]),
    servicesProvided: text({ mode: "json" }).$type<string[]>().notNull().default([]),
    projectDate: integer({ mode: "timestamp" }),
    duration: text(),
    featuredImageId: integer().references(() => media.id, { onDelete: "set null" }),
    galleryIds: text({ mode: "json" }).$type<number[]>().notNull().default([]),
    testimonialQuote: text(),
    testimonialAuthor: text(),
    testimonialRole: text(),
    relatedCaseStudyIds: text({ mode: "json" }).$type<number[]>().notNull().default([]),
    featured: integer({ mode: "boolean" }).notNull().default(false),
    sortOrder: integer().notNull().default(0),
    authorId: integer().references(() => users.id, { onDelete: "set null" }),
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
