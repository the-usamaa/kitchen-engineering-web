import { sql } from "drizzle-orm";

import { db } from "@/db/client";
import { rateLimits } from "@/db/schema";

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Fixed-window counter in one atomic upsert: a new or expired window restarts at 1,
 * otherwise the count increments. Backed by the DB so limits hold across restarts.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const windowSeconds = Math.ceil(windowMs / 1000);
  const now = sql`unixepoch()`;
  const expired = sql`${rateLimits.resetAt} <= ${now}`;

  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt: sql`unixepoch() + ${windowSeconds}` })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${expired} then unixepoch() + ${windowSeconds} else ${rateLimits.resetAt} end`,
        updatedAt: sql`unixepoch()`,
      },
    })
    .returning({ count: rateLimits.count, resetAt: rateLimits.resetAt });

  const retryAfterSeconds = Math.max(0, Math.ceil((row.resetAt.getTime() - Date.now()) / 1000));
  return { allowed: row.count <= limit, retryAfterSeconds };
}
