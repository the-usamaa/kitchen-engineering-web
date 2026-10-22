import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

import type { ActionFailure } from "@/lib/utils/action-result";

/** Copies server-side field errors from an ActionFailure onto React Hook Form fields. */
export function applyServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  result: ActionFailure,
): void {
  for (const [name, messages] of Object.entries(result.fieldErrors ?? {})) {
    const message = messages?.[0];
    if (message) form.setError(name as Path<T>, { type: "server", message });
  }
}
