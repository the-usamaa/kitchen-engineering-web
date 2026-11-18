import { and, eq, inArray, isNull, lte, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { blogPosts, caseStudies, pages, productCategories, products } from "@/db/schema";

const TABLES = { pages, caseStudies, blogPosts, productCategories, products } as const;

export type DueKind = keyof typeof TABLES;
export type PublishedDue = Record<DueKind, { id: number; slug: string }[]>;

/**
 * Puts live every record whose scheduled time has come: status "published", publishedAt
 * the scheduled time (so later slug changes add their 301), schedule cleared. Run by the
 * scheduled-publish job; returns what changed so the caller can refresh cache tags.
 */
export async function publishDueContent(now = new Date()): Promise<PublishedDue> {
  const result = {} as PublishedDue;
  for (const [kind, table] of Object.entries(TABLES) as [DueKind, (typeof TABLES)[DueKind]][]) {
    result[kind] = await db.transaction(async (tx) => {
      const due = await tx
        .select({ id: table.id, slug: table.slug })
        .from(table)
        .where(
          and(eq(table.status, "scheduled"), lte(table.scheduledFor, now), isNull(table.deletedAt)),
        )
        .for("update");
      if (due.length === 0) return [];
      await tx
        .update(table)
        .set({
          status: "published",
          publishedAt: sql`coalesce(${table.publishedAt}, ${table.scheduledFor})`,
          scheduledFor: null,
        })
        .where(
          inArray(
            table.id,
            due.map((row) => row.id),
          ),
        );
      return due;
    });
  }
  return result;
}
