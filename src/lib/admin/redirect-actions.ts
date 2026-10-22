"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { RedirectStatusCode } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  createRedirect,
  deleteRedirect,
  getRedirect,
  importRedirects,
  RedirectConflict,
  updateRedirect,
  type RedirectInput,
} from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { normalizeRedirectPath, parseRedirectImport } from "@/lib/content/redirect-path";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { redirectImportSchema, redirectSchema } from "@/lib/validation/redirects";
import { shallowDiff } from "./diff";

const FIX = "Please fix the highlighted fields.";
const ADMIN = ["admin"] as const;

/** Validated, normalised input, or field errors for the form. */
function parseRedirect(values: unknown): RedirectInput | { errors: Record<string, string[]> } {
  const parsed = redirectSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };
  const from = normalizeRedirectPath(parsed.data.fromPath, "from");
  const to = normalizeRedirectPath(parsed.data.toPath, "to");
  // The schema already ran these checks; this narrows the types.
  if (!from.ok || !to.ok) return { errors: { _form: ["Invalid path"] } };
  if (from.path === to.path) {
    return { errors: { toPath: ["The new path must differ from the old one"] } };
  }
  return {
    from: from.path,
    to: to.path,
    statusCode: Number(parsed.data.statusCode) as RedirectStatusCode,
  };
}

const conflictFailure = (error: unknown) => {
  if (error instanceof RedirectConflict) return failure(FIX, { [error.field]: [error.message] });
  throw error;
};

export async function createRedirectAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const input = parseRedirect(values);
  if ("errors" in input) return failure(FIX, input.errors);

  let created: { id: number; to: string };
  try {
    created = await createRedirect(input);
  } catch (error) {
    return conflictFailure(error);
  }
  updateTag(CACHE_TAGS.redirects);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "redirect",
    entityId: created.id,
    diff: { fromPath: input.from, toPath: created.to, statusCode: input.statusCode },
  });
  redirect("/admin/redirects?saved=1");
}

export async function updateRedirectAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const row = Number.isInteger(id) ? await getRedirect(id) : undefined;
  if (!row) return failure("This redirect no longer exists.");

  const input = parseRedirect(values);
  if ("errors" in input) return failure(FIX, input.errors);

  let to: string;
  try {
    ({ to } = await updateRedirect(id, input));
  } catch (error) {
    return conflictFailure(error);
  }
  updateTag(CACHE_TAGS.redirects);
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "redirect",
    entityId: id,
    diff: shallowDiff(
      { fromPath: row.fromPath, toPath: row.toPath, statusCode: row.statusCode },
      { fromPath: input.from, toPath: to, statusCode: input.statusCode },
    ),
  });
  return success();
}

export async function deleteRedirectAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const row = Number.isInteger(id) ? await getRedirect(id) : undefined;
  if (!row) return failure("This redirect no longer exists.");

  await deleteRedirect(id);
  updateTag(CACHE_TAGS.redirects);
  await recordAudit({
    userId: auth.user.id,
    action: "delete",
    entity: "redirect",
    entityId: id,
    diff: { fromPath: row.fromPath, toPath: row.toPath, statusCode: row.statusCode },
  });
  redirect("/admin/redirects?deleted=1");
}

export type ImportSummary = { created: number; updated: number };

export async function importRedirectsAction(values: unknown): Promise<ActionResult<ImportSummary>> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const parsed = redirectImportSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));

  const { rows, errors } = parseRedirectImport(parsed.data.rows);
  if (errors.length) {
    const shown = errors
      .slice(0, 20)
      .map((e) => (e.line ? `Line ${e.line}: ${e.message}` : e.message));
    if (errors.length > 20) shown.push(`…and ${errors.length - 20} more`);
    return failure(`Nothing was imported: ${errors.length} row(s) need fixing.`, { rows: shown });
  }
  if (rows.length === 0) return failure(FIX, { rows: ["No redirect rows found"] });

  let summary: ImportSummary;
  try {
    summary = await importRedirects(rows);
  } catch (error) {
    if (error instanceof RedirectConflict) {
      return failure("Nothing was imported.", { rows: [error.message] });
    }
    throw error;
  }
  updateTag(CACHE_TAGS.redirects);
  await recordAudit({
    userId: auth.user.id,
    action: "import",
    entity: "redirect",
    diff: summary,
  });
  return success(summary);
}
