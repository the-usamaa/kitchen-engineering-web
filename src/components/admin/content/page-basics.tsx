"use client";

import { useId } from "react";
import { useController } from "react-hook-form";
import type { z } from "zod";

import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { useFieldError } from "@/components/admin/schema-form/widgets";
import { controlClass, describedBy, FormControl } from "@/components/ui/form-control";
import { pageTitleSchema } from "@/lib/validation/pages";

/** Title + slug. A locked slug is shown read-only with the reason. */
export function PageBasics({
  urlPrefix,
  slugLocked,
  slugLockReason,
  titleSchema = pageTitleSchema,
}: {
  /** null = the page lives at "/" and has no editable path. */
  urlPrefix: string | null;
  slugLocked: boolean;
  slugLockReason: string;
  titleSchema?: z.ZodType;
}) {
  const slugId = useId();
  const { field } = useController({ name: "slug" });
  const error = useFieldError("slug");
  const help = slugLocked
    ? slugLockReason
    : "Lowercase letters, numbers and hyphens. Once published, changing it adds a permanent redirect from the old URL.";

  return (
    <div className="flex flex-col gap-5">
      <FieldRenderer name="title" schema={titleSchema} />
      <FormControl id={slugId} label="URL" help={help} error={error}>
        <div className="flex items-center">
          <span className="border-border bg-surface-muted text-muted flex min-h-10 items-center rounded-l-md border border-r-0 px-3 font-mono text-xs">
            {urlPrefix ?? "/"}
          </span>
          {urlPrefix === null ? (
            <span className="border-border text-muted flex min-h-10 flex-1 items-center rounded-r-md border px-3 text-sm">
              Home page
            </span>
          ) : (
            <input
              id={slugId}
              className={`${controlClass} min-h-10 rounded-l-none font-mono`}
              readOnly={slugLocked}
              aria-readonly={slugLocked}
              {...describedBy(slugId, help, error)}
              {...field}
              value={(field.value as string) ?? ""}
              onChange={(e) => field.onChange(e.target.value.toLowerCase())}
            />
          )}
        </div>
      </FormControl>
    </div>
  );
}
