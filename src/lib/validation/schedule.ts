import type { z } from "zod";

import { pktInputToDate } from "@/lib/utils/datetime";

/** A "scheduled" record needs a future publish time (Pakistan time input). */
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
  } else if (when.getTime() <= Date.now()) {
    ctx.addIssue({ code: "custom", path: ["scheduledFor"], message: "Must be in the future" });
  }
}
