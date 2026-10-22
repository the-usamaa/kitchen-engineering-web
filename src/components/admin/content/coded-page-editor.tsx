"use client";

import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { SchemaFields } from "@/components/admin/schema-form/field-renderer";
import { CODED_PAGE_STATUSES, type CodedPageKey } from "@/config/constants";
import { pageFieldSchemas } from "@/config/page-fields";
import { saveCodedPageAction } from "@/lib/admin/page-actions";
import { codedPageEditSchema } from "@/lib/validation/pages";
import { PageBasics } from "./page-basics";
import { PublishPanel } from "./publish-panel";
import { SeoPanel } from "./seo-panel";

export function CodedPageEditor({
  id,
  pageKey,
  values,
  slugLocked,
  slugLockReason,
  publishedAt,
  seo,
}: {
  id: number;
  pageKey: CodedPageKey;
  values: Record<string, unknown>;
  slugLocked: boolean;
  slugLockReason: string;
  publishedAt: string | null;
  seo: {
    siteUrl: string;
    titleTemplate: string;
    fallbackDescription: string;
    takenTitles: string[];
  };
}) {
  return (
    <div className="border-border bg-surface rounded-lg border p-5 sm:p-6">
      <EditorForm
        schema={codedPageEditSchema(pageKey)}
        defaultValues={values}
        onSave={(next) => saveCodedPageAction(id, next)}
        successMessage="Page saved."
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <Section title="Basics">
              <PageBasics
                urlPrefix={pageKey === "home" ? null : "/"}
                slugLocked={slugLocked}
                slugLockReason={slugLockReason}
              />
            </Section>
            <Section title="Content">
              <SchemaFields schema={pageFieldSchemas[pageKey]} prefix="fields" />
            </Section>
          </div>
          <aside className="xl:border-border flex flex-col gap-8 xl:border-l xl:pl-8">
            <Section title="Publishing">
              <PublishPanel statuses={CODED_PAGE_STATUSES} publishedAt={publishedAt} />
            </Section>
            <Section title="SEO">
              <SeoPanel
                siteUrl={seo.siteUrl}
                pathForSlug={{ prefix: "/", isHome: pageKey === "home" }}
                titleTemplate={seo.titleTemplate}
                fallbackDescription={seo.fallbackDescription}
                takenTitles={seo.takenTitles}
              />
            </Section>
          </aside>
        </div>
      </EditorForm>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
