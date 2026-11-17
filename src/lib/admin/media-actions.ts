"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import { recordAudit } from "@/db/queries/audit";
import { getMedia, updateMediaText, type MediaUsage } from "@/db/queries/media";
import { authorizeAction } from "@/lib/auth/guards";
import { deleteMediaIfUnused } from "@/lib/media/service";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { mediaTextSchema } from "@/lib/validation/media";
import { shallowDiff } from "./diff";

export async function updateMediaTextAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const existing = Number.isInteger(id) ? await getMedia(id) : undefined;
  if (!existing) return failure("This file no longer exists.");

  const parsed = mediaTextSchema.safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }

  const next = { altText: parsed.data.altText || null, caption: parsed.data.caption || null };
  await updateMediaText(id, next);
  // Alt text is rendered wherever the image appears, so every cached page using media refreshes.
  revalidateTag(CACHE_TAGS.media, { expire: 0 });
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "media",
    entityId: id,
    diff: shallowDiff({ altText: existing.altText, caption: existing.caption }, next),
  });
  return success();
}

export async function deleteMediaAction(
  id: number,
): Promise<ActionResult | { ok: false; error: string; usage: MediaUsage[] }> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;
  if (!Number.isInteger(id)) return failure("This file no longer exists.");

  const result = await deleteMediaIfUnused(id);
  if (!result.deleted) {
    return { ok: false, error: "This file is in use and can't be deleted.", usage: result.usage };
  }
  revalidateTag(CACHE_TAGS.media, { expire: 0 });
  await recordAudit({ userId: auth.user.id, action: "delete", entity: "media", entityId: id });
  redirect("/admin/media?deleted=1");
}
