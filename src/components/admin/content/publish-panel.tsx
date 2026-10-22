"use client";

import { useId } from "react";
import { useController, useWatch } from "react-hook-form";

import { useFieldError } from "@/components/admin/schema-form/widgets";
import { controlClass, describedBy, FormControl } from "@/components/ui/form-control";
import { formatDate } from "@/lib/utils/format";

const LABELS: Record<string, string> = {
  draft: "Draft (hidden from the site)",
  published: "Published",
  scheduled: "Scheduled",
  archived: "Archived",
};

const SCHEDULE_HELP =
  "Scheduled content goes live automatically once scheduled publishing is enabled on the server.";

/** Status select + scheduled time (Pakistan time). Values: `status`, `scheduledFor`. */
export function PublishPanel({
  statuses,
  publishedAt,
}: {
  statuses: readonly string[];
  publishedAt: string | null;
}) {
  const statusId = useId();
  const whenId = useId();
  const { field: status } = useController({ name: "status" });
  const { field: when } = useController({ name: "scheduledFor" });
  const current = useWatch({ name: "status" }) as string;
  const whenError = useFieldError("scheduledFor");

  return (
    <div className="flex flex-col gap-4">
      <FormControl id={statusId} label="Status">
        <select id={statusId} className={`${controlClass} min-h-10`} {...status}>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {LABELS[s] ?? s}
            </option>
          ))}
        </select>
      </FormControl>
      {current === "scheduled" && (
        <FormControl
          id={whenId}
          label="Publish at (Pakistan time)"
          help={SCHEDULE_HELP}
          error={whenError}
        >
          <input
            id={whenId}
            type="datetime-local"
            className={`${controlClass} min-h-10`}
            {...describedBy(whenId, SCHEDULE_HELP, whenError)}
            {...when}
            value={(when.value as string | null) ?? ""}
            onChange={(e) => when.onChange(e.target.value || null)}
          />
        </FormControl>
      )}
      <p className="text-muted text-xs">
        {publishedAt ? `First published ${formatDate(publishedAt)}.` : "Not published yet."}
      </p>
    </div>
  );
}
