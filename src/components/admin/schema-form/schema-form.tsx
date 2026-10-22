"use client";

import type { FieldValues } from "react-hook-form";
import type { z } from "zod";

import type { ActionResult } from "@/lib/utils/action-result";
import { EditorForm } from "./editor-form";
import { SchemaFields } from "./field-renderer";

/** An EditorForm whose body is every field of `schema`, generated from its metadata. */
export function SchemaForm(props: {
  schema: z.ZodObject;
  defaultValues: FieldValues;
  onSave: (values: unknown) => Promise<ActionResult | undefined>;
  successMessage?: string;
  layout?: "page" | "inline";
  submitLabel?: string;
}) {
  return (
    <EditorForm {...props}>
      <SchemaFields schema={props.schema} />
    </EditorForm>
  );
}
