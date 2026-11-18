"use client";

import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { SchemaFields } from "@/components/admin/schema-form/field-renderer";
import { CONTENT_STATUSES } from "@/config/constants";
import { saveBlogPostAction } from "@/lib/admin/blog-post-actions";
import { BLOG_BASE } from "@/lib/content/paths";
import {
  blogPostContentSchema,
  blogPostEditSchema,
  blogTitleSchema,
} from "@/lib/validation/blog-post";
import { PageBasics } from "./page-basics";
import { PublishPanel } from "./publish-panel";
import { SeoPanel } from "./seo-panel";

export function BlogPostEditor({
  id,
  values,
  publishedAt,
  seo,
}: {
  id: number;
  values: Record<string, unknown>;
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
        schema={blogPostEditSchema}
        defaultValues={values}
        onSave={(next) => saveBlogPostAction(id, next)}
        successMessage="Post saved."
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <Section title="Basics">
              <PageBasics
                urlPrefix={`${BLOG_BASE}/`}
                slugLocked={false}
                slugLockReason=""
                titleSchema={blogTitleSchema}
              />
            </Section>
            <Section title="Content">
              <SchemaFields schema={blogPostContentSchema} prefix="content" />
            </Section>
          </div>
          <aside className="xl:border-border flex flex-col gap-8 xl:border-l xl:pl-8">
            <Section title="Publishing">
              <PublishPanel statuses={CONTENT_STATUSES} publishedAt={publishedAt} />
              <p className="text-muted text-xs">
                To publish: excerpt, featured image (with alt text) and a body.
              </p>
            </Section>
            <Section title="SEO">
              <SeoPanel
                {...seo}
                pathForSlug={{ prefix: `${BLOG_BASE}/` }}
                fallbackField="content.excerpt"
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
