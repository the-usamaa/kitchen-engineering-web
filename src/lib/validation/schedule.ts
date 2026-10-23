import type { z } from "zod";

import { dateToPktInput, pktInputToDate } from "@/lib/utils/datetime";

/**
 * A "scheduled" record needs a publish time (Pakistan time input). Whether a past time is
 * allowed depends on the stored record, so the server checks that (resolveSchedule).
 */
export function scheduleRule(
  value: { status: string; scheduledFor: string | null },
  ctx: z.RefinementCtx,
) {
  if (value.status !== "scheduled") return;
  const when = pktInputToDate(value.scheduledFor);
  if (!when) {
    ctx.addIssue({
      code: "custom",
      path: ["scheduledFor"],
      message: "Choose a publish date and time",
    });
  }
}

/** Published or scheduled: the record owns its URL and must pass the publish rules. */
export const goesLive = (status: string) => status === "published" || status === "scheduled";

/**
 * Status and dates a save writes. A scheduled time that has passed is only accepted when
 * it's the stored one (the record is overdue, e.g. the publish job hasn't run yet): saving
 * then publishes it as of that time. A newly chosen past time is a mistake.
 */
export function resolveSchedule<S extends string>(
  input: { status: S; scheduledFor: string | null },
  stored: { scheduledFor: Date | null; publishedAt: Date | null },
  now = new Date(),
):
  | { error: string }
  | { status: S | "published"; scheduledFor: Date | null; publishedAt: Date | null } {
  if (input.status !== "scheduled") {
    return {
      status: input.status,
      scheduledFor: null,
      // First publish stamps publishedAt; later saves keep the original date.
      publishedAt: input.status === "published" ? (stored.publishedAt ?? now) : stored.publishedAt,
    };
  }
  const when = pktInputToDate(input.scheduledFor);
  if (!when) return { error: "Choose a publish date and time" };
  if (when > now)
    return { status: input.status, scheduledFor: when, publishedAt: stored.publishedAt };
  // The input has minute precision, so compare in the same form.
  if (dateToPktInput(stored.scheduledFor) === input.scheduledFor) {
    return { status: "published", scheduledFor: null, publishedAt: stored.publishedAt ?? when };
  }
  return { error: "Must be in the future" };
}
