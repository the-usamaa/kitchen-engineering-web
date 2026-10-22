"use client";

import { useId } from "react";
import { useController } from "react-hook-form";

import { PageBasics } from "@/components/admin/content/page-basics";
import { PublishPanel } from "@/components/admin/content/publish-panel";
import { SeoPanel } from "@/components/admin/content/seo-panel";
import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { SchemaFields } from "@/components/admin/schema-form/field-renderer";
import { useFieldError } from "@/components/admin/schema-form/widgets";
import { controlClass, FormControl } from "@/components/ui/form-control";
import { CONTENT_STATUSES } from "@/config/constants";
import { saveCategoryAction } from "@/lib/admin/category-actions";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import {
  categoryContentSchema,
  categoryEditSchema,
  categoryNameSchema,
} from "@/lib/validation/catalogue";
import { EditorSection } from "./editor-section";

type Option = { id: number; name: string; slug: string };
type SeoProps = {
  siteUrl: string;
  titleTemplate: string;
  fallbackDescription: string;
  takenTitles: string[];
};

export function CategoryEditor({
  id,
  values,
  parents,
  hasChildren,
  publishedAt,
  seo,
}: {
  id: number;
  values: Record<string, unknown>;
  parents: Option[];
  hasChildren: boolean;
  publishedAt: string | null;
  seo: SeoProps;
}) {
  return (
    <div className="border-border bg-surface rounded-lg border p-5 sm:p-6">
      <EditorForm
        schema={categoryEditSchema}
        defaultValues={values}
        onSave={(next) => saveCategoryAction(id, next)}
        successMessage="Category saved."
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <EditorSection title="Basics">
              <ParentSelect parents={parents} hasChildren={hasChildren} />
              <PageBasics
                urlPrefix={`${PRODUCTS_BASE}/`}
                slugLocked={false}
                slugLockReason=""
                titleSchema={categoryNameSchema}
              />
            </EditorSection>
            <EditorSection title="Content">
              <SchemaFields schema={categoryContentSchema} prefix="content" omit={["parentId"]} />
            </EditorSection>
          </div>
          <aside className="xl:border-border flex flex-col gap-8 xl:border-l xl:pl-8">
            <EditorSection title="Publishing">
              <PublishPanel statuses={CONTENT_STATUSES} publishedAt={publishedAt} />
            </EditorSection>
            <EditorSection title="SEO">
              <SeoPanel
                {...seo}
                pathForSlug={{ prefix: `${PRODUCTS_BASE}/` }}
                fallbackField="content.description"
              />
            </EditorSection>
          </aside>
        </div>
      </EditorForm>
    </div>
  );
}

function ParentSelect({ parents, hasChildren }: { parents: Option[]; hasChildren: boolean }) {
  const id = useId();
  const { field } = useController({ name: "content.parentId" });
  const error = useFieldError("content.parentId");
  return (
    <FormControl
      id={id}
      label="Parent category"
      help={
        hasChildren
          ? "This category has sub-categories, so it stays top-level."
          : "Optional. Categories go two levels deep at most."
      }
      error={error}
    >
      <select
        id={id}
        className={`${controlClass} min-h-10`}
        disabled={hasChildren}
        value={typeof field.value === "number" ? String(field.value) : ""}
        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
        onBlur={field.onBlur}
      >
        <option value="">None (top level)</option>
        {parents.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </FormControl>
  );
}
