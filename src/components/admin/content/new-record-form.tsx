"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";

import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { slugify } from "@/lib/content/slug";
import { createCaseStudyAction } from "@/lib/admin/case-study-actions";
import { createCategoryAction } from "@/lib/admin/category-actions";
import { createGenericPageAction } from "@/lib/admin/generic-page-actions";
import { createProductAction } from "@/lib/admin/product-actions";
import { newCaseStudySchema } from "@/lib/validation/case-study";
import { newCategorySchema, newProductSchema } from "@/lib/validation/catalogue";
import { newGenericPageSchema } from "@/lib/validation/pages";

// Zod schemas can't be passed from Server to Client Components, so pages pass a kind
// and the client looks up the schema and action here.
const KINDS = {
  page: { schema: newGenericPageSchema, onCreate: createGenericPageAction },
  caseStudy: { schema: newCaseStudySchema, onCreate: createCaseStudyAction },
  category: { schema: newCategorySchema, onCreate: createCategoryAction },
  product: { schema: newProductSchema, onCreate: createProductAction },
} as const;

/** Title + slug "create draft" form shared by pages, case studies, products… */
export function NewRecordForm({ kind }: { kind: keyof typeof KINDS }) {
  const { schema, onCreate } = KINDS[kind];
  return (
    <EditorForm
      schema={schema}
      defaultValues={{ title: "", slug: "" }}
      onSave={onCreate}
      layout="inline"
      submitLabel="Create draft"
    >
      <AutoSlugFields schema={schema} />
    </EditorForm>
  );
}

/** The slug follows the title until someone edits the slug by hand. */
function AutoSlugFields({
  schema,
}: {
  schema: z.ZodObject<{ title: z.ZodType; slug: z.ZodType }>;
}) {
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
      <FieldRenderer name="title" schema={schema.shape.title} />
      <FieldRenderer name="slug" schema={schema.shape.slug} />
    </div>
  );
}
