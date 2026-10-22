"use server";

import { recordAudit } from "@/db/queries/audit";
import { getEnquiry, markEnquiryRead, updateEnquiry } from "@/db/queries/leads";
import { authorizeAction } from "@/lib/auth/guards";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { enquiryAdminSchema } from "@/lib/validation/enquiries";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { shallowDiff } from "./diff";

export async function updateEnquiryAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const row = Number.isInteger(id) ? await getEnquiry(id) : undefined;
  if (!row) return failure("This enquiry no longer exists.");

  const parsed = enquiryAdminSchema.safeParse(values);
  if (!parsed.success)
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));

  const next = { status: parsed.data.status, notes: parsed.data.notes || null };
  await updateEnquiry(id, next);
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "enquiry",
    entityId: id,
    diff: shallowDiff({ status: row.enquiry.status, notes: row.enquiry.notes }, next),
  });
  return success();
}

/** Called when an enquiry is opened; only "new" ones change, so it's safe to repeat. */
export async function markEnquiryReadAction(
  id: number,
): Promise<ActionResult<{ changed: boolean }>> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;
  if (!Number.isInteger(id)) return failure("Not found.");
  return success({ changed: await markEnquiryRead(id) });
}
