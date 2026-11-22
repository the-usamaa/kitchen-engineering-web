"use server";

import { updateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { recordAudit } from "@/db/queries/audit";
import { saveSetting } from "@/db/queries/settings";
import { authorizeAction } from "@/lib/auth/guards";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { resetMaintenanceCache } from "@/db/queries/public/maintenance";
import { isSettingsKey, settingsSchemas, type SettingsKey } from "@/lib/validation/settings";
import { shallowDiff } from "./diff";

/** authenticate → authorize (admin) → validate → write → revalidate → audit (docs/01). */
export async function saveSettingsAction(section: string, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(["admin"]);
  if ("denied" in auth) return auth.denied;
  if (!isSettingsKey(section)) return failure("Unknown settings section.");

  const parsed = settingsSchemas[section].safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }

  const key: SettingsKey = section;
  const previous = await saveSetting(key, parsed.data, auth.user.id);
  updateTag(CACHE_TAGS.settings);
  resetMaintenanceCache();
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "settings",
    entityId: key,
    diff: shallowDiff(previous, parsed.data),
  });
  return success();
}
