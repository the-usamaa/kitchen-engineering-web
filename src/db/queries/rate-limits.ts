import { eq, lte, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { rateLimits } from "@/db/schema";

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Fixed-window counter in one atomic upsert: a new or expired window restarts at 1,
 * otherwise the count increments. Backed by the DB so limits hold across restarts.
 * The upsert locks the row, so reading it back in the same transaction sees this call's count.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const windowSeconds = Math.ceil(windowMs / 1000);
  const now = sql`utc_timestamp(3)`;
  const windowEnd = sql`date_add(utc_timestamp(3), interval ${windowSeconds} second)`;
  const expired = sql`${rateLimits.resetAt} <= ${now}`;

  const row = await db.transaction(async (tx) => {
    await tx
      .insert(rateLimits)
      .values({ key, count: 1, resetAt: windowEnd })
      .onDuplicateKeyUpdate({
        // MySQL/MariaDB assign left to right and drizzle emits SET in schema column order:
        // `count` must read the old reset_at, so it stays declared before `resetAt`.
        set: {
          count: sql`case when ${expired} then 1 else ${rateLimits.count} + 1 end`,
          resetAt: sql`case when ${expired} then ${windowEnd} else ${rateLimits.resetAt} end`,
          updatedAt: now,
        },
      });
    const [current] = await tx
      .select({ count: rateLimits.count, resetAt: rateLimits.resetAt })
      .from(rateLimits)
      .where(eq(rateLimits.key, key));
    return current;
  });

  const retryAfterSeconds = Math.max(0, Math.ceil((row.resetAt.getTime() - Date.now()) / 1000));
  return { allowed: row.count <= limit, retryAfterSeconds };
}

/** Expired windows count for nothing; without this every client ever seen keeps a row. */
export async function deleteExpiredRateLimits() {
  await db.delete(rateLimits).where(lte(rateLimits.resetAt, sql`utc_timestamp(3)`));
}
