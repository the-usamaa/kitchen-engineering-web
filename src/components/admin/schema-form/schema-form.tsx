"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, type FieldValues } from "react-hook-form";
import type { z } from "zod";

import { applyServerErrors } from "@/components/admin/form-errors";
import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import type { ActionResult } from "@/lib/utils/action-result";
import { SchemaFields } from "./field-renderer";

/**
 * Generic dashboard form: renders every field of `schema`, validates with the same
 * schema the server uses, warns on unsaved changes, and maps server field errors back.
 */
export function SchemaForm({
  schema,
  defaultValues,
  onSave,
  successMessage = "Saved.",
  layout = "page",
}: {
  schema: z.ZodObject;
  defaultValues: FieldValues;
  onSave: (values: unknown) => Promise<ActionResult>;
  successMessage?: string;
  /** "page": save bar sticks to the viewport bottom (form fills a p-5/sm:p-6 card). "inline": plain row. */
  layout?: "page" | "inline";
}) {
  const { toast } = useToast();
  const form = useForm<FieldValues>({
    // zod input/output types differ (trim, defaults); values are re-validated on the server.
    resolver: zodResolver(schema as z.ZodType<FieldValues, FieldValues>),
    defaultValues,
  });
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedChanges(isDirty);

  const onSubmit = form.handleSubmit(
    async (values) => {
      const result = await onSave(values);
      if (result.ok) {
        form.reset(values);
        toast("success", successMessage);
        return;
      }
      applyServerErrors(form, result);
      toast("error", result.error);
    },
    () => toast("error", "Please fix the highlighted fields."),
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <SchemaFields schema={schema} />
        <div
          className={
            layout === "page"
              ? "border-border bg-surface/95 sticky bottom-0 -mx-5 -mb-5 flex items-center gap-3 rounded-b-lg border-t px-5 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6"
              : "flex flex-wrap items-center gap-3"
          }
        >
          <Button type="submit" pending={isSubmitting} disabled={!isDirty}>
            Save changes
          </Button>
          {isDirty && (
            <>
              <Button type="button" variant="ghost" onClick={() => form.reset()}>
                Discard
              </Button>
              <span className="text-muted text-sm">Unsaved changes</span>
            </>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
