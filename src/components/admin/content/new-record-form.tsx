"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { createGenericPageAction } from "@/lib/admin/generic-page-actions";
import { slugify } from "@/lib/content/slug";
import { newGenericPageSchema } from "@/lib/validation/pages";

export function NewPageForm() {
  return (
    <EditorForm
      schema={newGenericPageSchema}
      defaultValues={{ title: "", slug: "" }}
      onSave={createGenericPageAction}
      layout="inline"
      submitLabel="Create draft"
    >
      <AutoSlugFields />
    </EditorForm>
  );
}

/** The slug follows the title until someone edits the slug by hand. */
function AutoSlugFields() {
  const { setValue, getValues } = useFormContext();
  const title = useWatch({ name: "title" }) as string;
  const lastAuto = useRef("");

  useEffect(() => {
    if (getValues("slug") !== lastAuto.current) return; // edited by hand: leave it
    const suggested = slugify(title ?? "");
    lastAuto.current = suggested;
    setValue("slug", suggested, { shouldDirty: true });
  }, [title, getValues, setValue]);

  return (
    <div className="flex flex-col gap-5">
      <FieldRenderer name="title" schema={newGenericPageSchema.shape.title} />
      <FieldRenderer name="slug" schema={newGenericPageSchema.shape.slug} />
    </div>
  );
}
