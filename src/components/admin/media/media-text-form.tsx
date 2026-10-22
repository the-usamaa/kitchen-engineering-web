"use client";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { updateMediaTextAction } from "@/lib/admin/media-actions";
import { mediaTextSchema } from "@/lib/validation/media";

export function MediaTextForm({
  id,
  values,
}: {
  id: number;
  values: { altText: string; caption: string };
}) {
  return (
    <SchemaForm
      schema={mediaTextSchema}
      defaultValues={values}
      onSave={(next) => updateMediaTextAction(id, next)}
      layout="inline"
    />
  );
}
