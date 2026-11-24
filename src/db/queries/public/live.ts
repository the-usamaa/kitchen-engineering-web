import { and, eq, isNull, type SQL } from "drizzle-orm";
import type { MySqlColumn } from "drizzle-orm/mysql-core";

/**
 * The one definition of "public" (docs/05): published and not deleted. Scheduled counts
 * as not yet live; the cron job flips it to published when its time comes. Parents
 * (page, category) must pass the same test, which each reader adds with its join.
 */
export function isLive(table: { status: MySqlColumn; deletedAt: MySqlColumn }): SQL {
  return and(eq(table.status, "published"), isNull(table.deletedAt))!;
}

/** Drops columns the public site must never see: who wrote it, and editor-only notes. */
export function withoutPrivate<
  T extends { authorId: unknown; focusKeyword: unknown; secondaryKeywords: unknown },
>(row: T): Omit<T, "authorId" | "focusKeyword" | "secondaryKeywords"> {
  const copy: Partial<T> = { ...row };
  delete copy.authorId;
  delete copy.focusKeyword;
  delete copy.secondaryKeywords;
  return copy as Omit<T, "authorId" | "focusKeyword" | "secondaryKeywords">;
}
