"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { FormProvider, useForm, type FieldValues } from "react-hook-form";
import type { z } from "zod";

import { applyServerErrors } from "@/components/admin/form-errors";
import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import type { ActionResult } from "@/lib/utils/action-result";

/**
 * Form shell shared by every dashboard editor: React Hook Form with the server's Zod
 * schema, unsaved-changes guard, server error mapping, toasts and the save bar.
 * Layout is up to `children` (generated fields, custom panels, or both).
 */
export function EditorForm({
  schema,
  defaultValues,
  onSave,
  successMessage = "Saved.",
  layout = "page",
  submitLabel = "Save changes",
  children,
}: {
  schema: z.ZodObject;
  defaultValues: FieldValues;
  onSave: (values: unknown) => Promise<ActionResult | undefined>;
  successMessage?: string;
  /** "page": save bar sticks to the viewport bottom (form fills a p-5/sm:p-6 card). "inline": plain row. */
  layout?: "page" | "inline";
  submitLabel?: string;
  children: ReactNode;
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
      let result: Awaited<ReturnType<typeof onSave>>;
      try {
        result = await onSave(values);
      } catch {
        // Expected failures come back as results; a throw is a server or network error.
        toast("error", "Couldn't save. Check your connection and try again.");
        return;
      }
      // An action that redirects (e.g. "create") navigates away and returns nothing.
      if (!result) return;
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
        {children}
        <div
          className={
            layout === "page"
              ? "border-border bg-surface/95 sticky bottom-0 -mx-5 -mb-5 flex items-center gap-3 rounded-b-lg border-t px-5 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6"
              : "flex flex-wrap items-center gap-3"
          }
        >
          <Button type="submit" pending={isSubmitting} disabled={!isDirty}>
            {submitLabel}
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
