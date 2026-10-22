"use client";

import { useId } from "react";
import { useController, useWatch } from "react-hook-form";

import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { useFieldError } from "@/components/admin/schema-form/widgets";
import { controlClass, FormControl } from "@/components/ui/form-control";
import { CONTENT_STATUSES } from "@/config/constants";
import { saveGenericPageAction } from "@/lib/admin/generic-page-actions";
import { genericPageEditSchema } from "@/lib/validation/pages";
import { PageBasics } from "./page-basics";
import { PublishPanel } from "./publish-panel";
import { SeoPanel } from "./seo-panel";

type ParentOption = { id: number; title: string; slug: string };
type SeoProps = {
  siteUrl: string;
  titleTemplate: string;
  fallbackDescription: string;
  takenTitles: string[];
};

const shape = genericPageEditSchema.shape;

export function GenericPageEditor({
  id,
  values,
  parents,
  hasChildren,
  publishedAt,
  seo,
}: {
  id: number;
  values: Record<string, unknown>;
  parents: ParentOption[];
  hasChildren: boolean;
  publishedAt: string | null;
  seo: SeoProps;
}) {
  return (
    <div className="border-border bg-surface rounded-lg border p-5 sm:p-6">
      <EditorForm
        schema={genericPageEditSchema}
        defaultValues={values}
        onSave={(next) => saveGenericPageAction(id, next)}
        successMessage="Page saved."
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <Section title="Basics">
              <ParentAwareBasics parents={parents} hasChildren={hasChildren} />
            </Section>
            <Section title="Hero">
              <FieldRenderer name="heroHeading" schema={shape.heroHeading} />
              <FieldRenderer name="heroSubheading" schema={shape.heroSubheading} />
              <FieldRenderer name="heroImageId" schema={shape.heroImageId} />
            </Section>
            <Section title="Content">
              <FieldRenderer name="sections" schema={shape.sections} />
            </Section>
          </div>
          <aside className="xl:border-border flex flex-col gap-8 xl:border-l xl:pl-8">
            <Section title="Publishing">
              <PublishPanel statuses={CONTENT_STATUSES} publishedAt={publishedAt} />
            </Section>
            <Section title="SEO">
              <ParentAwareSeo parents={parents} seo={seo} />
            </Section>
          </aside>
        </div>
      </EditorForm>
    </div>
  );
}

function useUrlPrefix(parents: ParentOption[]) {
  const parentId = useWatch({ name: "parentId" }) as number | null;
  const parent = parents.find((p) => p.id === parentId);
  return parent ? `/${parent.slug}/` : "/";
}

function ParentAwareBasics({
  parents,
  hasChildren,
}: {
  parents: ParentOption[];
  hasChildren: boolean;
}) {
  const selectId = useId();
  const { field } = useController({ name: "parentId" });
  const error = useFieldError("parentId");
  const help = hasChildren
    ? "This page has sub-pages, so it stays at the top level."
    : "Optional. Nests this page's URL under another page, e.g. /locations/lahore.";

  return (
    <div className="flex flex-col gap-5">
      <FormControl id={selectId} label="Parent page" help={help} error={error}>
        <select
          id={selectId}
          className={`${controlClass} min-h-10`}
          disabled={hasChildren}
          value={typeof field.value === "number" ? String(field.value) : ""}
          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
          onBlur={field.onBlur}
        >
          <option value="">None (top level)</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} (/{p.slug})
            </option>
          ))}
        </select>
      </FormControl>
      <PageBasics urlPrefix={useUrlPrefix(parents)} slugLocked={false} slugLockReason="" />
    </div>
  );
}

function ParentAwareSeo({ parents, seo }: { parents: ParentOption[]; seo: SeoProps }) {
  return <SeoPanel {...seo} pathForSlug={{ prefix: useUrlPrefix(parents) }} />;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
