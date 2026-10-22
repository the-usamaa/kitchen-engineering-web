import { eq, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { redirects } from "@/db/schema";

type Executor = Pick<typeof db, "insert" | "update" | "delete">;

/**
 * Records a 301 for a slug change without creating chains or loops (docs/03):
 * redirects that pointed at the old path are repointed to the new one, and any
 * redirect *from* the new path is dropped, since that URL is live again.
 */
export async function addSlugRedirect(tx: Executor, fromPath: string, toPath: string) {
  if (fromPath === toPath) return;
  await tx.delete(redirects).where(eq(redirects.fromPath, toPath));
  await tx.update(redirects).set({ toPath }).where(eq(redirects.toPath, fromPath));
  await tx
    .insert(redirects)
    .values({ fromPath, toPath, statusCode: 301, automatic: true })
    .onConflictDoUpdate({
      target: redirects.fromPath,
      set: { toPath, statusCode: 301, automatic: true, updatedAt: sql`unixepoch()` },
    });
}
