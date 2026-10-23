import { and, count, desc, eq, inArray, like, ne, or, sql, type SQL } from "drizzle-orm";

import {
  GONE_STATUS_CODE,
  type RedirectRowStatus,
  type RedirectStatusCode,
} from "@/config/constants";
import { db } from "@/db/client";
import { redirects } from "@/db/schema";

type Executor = Pick<typeof db, "insert" | "update" | "delete">;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type Redirect = typeof redirects.$inferSelect;

export const REDIRECTS_PAGE_SIZE = 50;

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
    .onDuplicateKeyUpdate({
      set: { toPath, statusCode: 301, automatic: true, updatedAt: new Date() },
    });
}

/**
 * Content is live (or scheduled to be) at this path, so no redirect may hide it: a new
 * record can take a URL an older one was renamed away from. Returns true if one was removed.
 */
export async function releasePath(path: string): Promise<boolean> {
  const [result] = await db.delete(redirects).where(eq(redirects.fromPath, path));
  return result.affectedRows > 0;
}

/**
 * Published content at `path` was deleted: the URL answers 410 Gone (docs/03), and so do
 * redirects that pointed at it, keeping the table flat. Content going live at the path
 * again removes the row (releasePath / addSlugRedirect).
 */
export async function markPathGone(tx: Executor, path: string) {
  await tx
    .update(redirects)
    .set({ toPath: null, statusCode: GONE_STATUS_CODE })
    .where(eq(redirects.toPath, path));
  await tx
    .insert(redirects)
    .values({ fromPath: path, toPath: null, statusCode: GONE_STATUS_CODE, automatic: true })
    .onDuplicateKeyUpdate({
      set: { toPath: null, statusCode: GONE_STATUS_CODE, automatic: true, updatedAt: new Date() },
    });
}

// ------------------------------------------------------------------- public

export type RedirectMatch = { id: number; toPath: string | null; statusCode: number };

/** Proxy lookup: one indexed read. `paths` are spellings of the same request path. */
export async function findRedirect(paths: string[]): Promise<RedirectMatch | undefined> {
  const [row] = await db
    .select({ id: redirects.id, toPath: redirects.toPath, statusCode: redirects.statusCode })
    .from(redirects)
    .where(inArray(redirects.fromPath, paths))
    .limit(1);
  return row;
}

export async function recordRedirectHit(id: number) {
  await db
    .update(redirects)
    .set({
      hits: sql`${redirects.hits} + 1`,
      lastHitAt: new Date(),
      updatedAt: sql`${redirects.updatedAt}`,
    })
    .where(eq(redirects.id, id));
}

// ------------------------------------------------------------------ dashboard

export type RedirectFilters = {
  q?: string;
  origin?: "manual" | "automatic";
  statusCode?: RedirectRowStatus;
};

function redirectWhere(filters: RedirectFilters) {
  const conditions: SQL[] = [];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(or(like(redirects.fromPath, term), like(redirects.toPath, term))!);
  }
  if (filters.origin) conditions.push(eq(redirects.automatic, filters.origin === "automatic"));
  if (filters.statusCode) conditions.push(eq(redirects.statusCode, filters.statusCode));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listRedirects(filters: RedirectFilters & { page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where = redirectWhere(filters);
  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(redirects)
      .where(where)
      .orderBy(desc(redirects.updatedAt), desc(redirects.id))
      .limit(REDIRECTS_PAGE_SIZE)
      .offset((page - 1) * REDIRECTS_PAGE_SIZE),
    db.select({ total: count() }).from(redirects).where(where),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / REDIRECTS_PAGE_SIZE)) };
}

export async function getRedirect(id: number): Promise<Redirect | undefined> {
  const [row] = await db.select().from(redirects).where(eq(redirects.id, id)).limit(1);
  return row;
}

export type RedirectInput = { from: string; to: string; statusCode: RedirectStatusCode };

/** Field-level reason a redirect can't be saved; nothing is written. */
export class RedirectConflict extends Error {
  constructor(
    readonly field: "fromPath" | "toPath",
    message: string,
  ) {
    super(message);
  }
}

/**
 * Creates (no `id`) or updates a hand-made redirect, keeping the table flat like
 * addSlugRedirect: a target that itself redirects is followed to its final page,
 * and redirects that pointed at `from` are repointed past it. Loops are refused.
 * Returns the stored target, which may differ from the one entered.
 */
async function applyRedirect(tx: Tx, input: RedirectInput, id?: number): Promise<string> {
  const notSelf = id === undefined ? undefined : ne(redirects.id, id);

  const [taken] = await tx
    .select({ id: redirects.id })
    .from(redirects)
    .where(and(eq(redirects.fromPath, input.from), notSelf))
    .limit(1)
    .for("update");
  if (taken) {
    throw new RedirectConflict("fromPath", "There's already a redirect from this path");
  }

  const [onward] = await tx
    .select({ toPath: redirects.toPath })
    .from(redirects)
    .where(and(eq(redirects.fromPath, input.to), notSelf))
    .limit(1)
    .for("update");
  if (onward && onward.toPath === null) {
    throw new RedirectConflict(
      "toPath",
      `${input.to} was deleted; choose a page that's still live`,
    );
  }
  const to = onward?.toPath ?? input.to;
  if (to === input.from) {
    throw new RedirectConflict(
      "toPath",
      onward
        ? `${input.to} already redirects to ${input.from}, so this would loop`
        : "The new path must differ from the old one",
    );
  }

  await tx
    .update(redirects)
    .set({ toPath: to })
    .where(and(eq(redirects.toPath, input.from), notSelf));

  const values = {
    fromPath: input.from,
    toPath: to,
    statusCode: input.statusCode,
    automatic: false,
  };
  if (id === undefined) await tx.insert(redirects).values(values);
  else await tx.update(redirects).set(values).where(eq(redirects.id, id));
  return to;
}

export async function createRedirect(input: RedirectInput) {
  return db.transaction(async (tx) => {
    const to = await applyRedirect(tx, input);
    const [row] = await tx
      .select({ id: redirects.id })
      .from(redirects)
      .where(eq(redirects.fromPath, input.from));
    return { id: row.id, to };
  });
}

export async function updateRedirect(id: number, input: RedirectInput) {
  return db.transaction(async (tx) => ({ to: await applyRedirect(tx, input, id) }));
}

export async function deleteRedirect(id: number) {
  await db.delete(redirects).where(eq(redirects.id, id));
}

/**
 * Imports rows in order, all or nothing: an existing redirect from the same path is
 * replaced. Throws RedirectConflict (with the row's line) when a row would loop.
 */
export async function importRedirects(rows: (RedirectInput & { line: number })[]) {
  return db.transaction(async (tx) => {
    let created = 0;
    let updated = 0;
    for (const row of rows) {
      const [existing] = await tx
        .select({ id: redirects.id })
        .from(redirects)
        .where(eq(redirects.fromPath, row.from))
        .limit(1)
        .for("update");
      try {
        await applyRedirect(tx, row, existing?.id);
      } catch (error) {
        if (error instanceof RedirectConflict) {
          throw new RedirectConflict(error.field, `Line ${row.line}: ${error.message}`);
        }
        throw error;
      }
      if (existing) updated++;
      else created++;
    }
    return { created, updated };
  });
}
