import "server-only";

import { duplicateKeyIndex } from "@/db/errors";
import { failure, type ActionFailure } from "@/lib/utils/action-result";

const FIX = "Please fix the highlighted fields.";

/**
 * Runs a write whose uniqueness was checked beforehand. If another save took the value in
 * between, the unique index rejects it; that becomes a field error instead of a 500.
 * `fields` maps index names to the form field and message to show.
 */
export async function withUniqueFields<T>(
  write: () => Promise<T>,
  fields: Record<string, [field: string, message: string]>,
): Promise<{ ok: true; value: T } | ActionFailure> {
  try {
    return { ok: true, value: await write() };
  } catch (error) {
    const hit = fields[duplicateKeyIndex(error) ?? ""];
    if (!hit) throw error;
    return failure(FIX, { [hit[0]]: [hit[1]] });
  }
}
