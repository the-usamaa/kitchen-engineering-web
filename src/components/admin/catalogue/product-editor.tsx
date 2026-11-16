"use client";

import { useWatch } from "react-hook-form";

import { PageBasics } from "@/components/admin/content/page-basics";
import { PublishPanel } from "@/components/admin/content/publish-panel";
import { SeoPanel } from "@/components/admin/content/seo-panel";
import { EditorForm } from "@/components/admin/schema-form/editor-form";
import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { CONTENT_STATUSES } from "@/config/constants";
import { saveProductAction } from "@/lib/admin/product-actions";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import {
  productContentSchema,
  productEditSchema,
  productTitleSchema,
} from "@/lib/validation/catalogue";
import { EditorSection } from "./editor-section";
import { PricingPanel } from "./pricing-panel";

type SeoProps = {
  siteUrl: string;
  titleTemplate: string;
  fallbackDescription: string;
  takenTitles: string[];
};

const shape = productContentSchema.shape;
const fields = (...keys: (keyof typeof shape)[]) =>
  keys.map((key) => <FieldRenderer key={key} name={`content.${key}`} schema={shape[key]} />);

export function ProductEditor({
  id,
  values,
  categorySlugs,
  publishedAt,
  seo,
}: {
  id: number;
  values: Record<string, unknown>;
  /** id → slug, so the URL preview follows the chosen primary category. */
  categorySlugs: Record<number, string>;
  publishedAt: string | null;
  seo: SeoProps;
}) {
  return (
    <div className="border-border bg-surface rounded-lg border p-5 sm:p-6">
      <EditorForm
        schema={productEditSchema}
        defaultValues={values}
        onSave={(next) => saveProductAction(id, next)}
        successMessage="Product saved."
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <EditorSection title="Basics">
              <CategoryAwareBasics categorySlugs={categorySlugs} />
              {fields("extraCategoryIds", "sku", "brand", "model")}
            </EditorSection>
            {/* Sections follow the product page from top to bottom. */}
            <EditorSection title="Hero">{fields("imageIds", "shortDescription")}</EditorSection>
            <EditorSection title="Price, availability and buttons">
              <PricingPanel />
            </EditorSection>
            <EditorSection title="Overview">
              {fields("overviewHeading", "overviewIntro", "features", "description")}
            </EditorSection>
            <EditorSection title="Specifications">
              {fields("specifications")}
              <div className="grid gap-4 sm:grid-cols-4">
                {fields("widthMm", "depthMm", "heightMm", "weightKg")}
              </div>
              {fields("dimensionImageId")}
            </EditorSection>
            <EditorSection title="Documents">{fields("documentIds")}</EditorSection>
            <EditorSection title="Catalogue filters">
              {fields("businessTypes", "powerSource")}
            </EditorSection>
            <EditorSection title="Related and merchandising">
              {fields("relatedProductIds", "featured", "sortOrder")}
            </EditorSection>
          </div>
          <aside className="xl:border-border flex flex-col gap-8 xl:border-l xl:pl-8">
            <EditorSection title="Publishing">
              <PublishPanel statuses={CONTENT_STATUSES} publishedAt={publishedAt} />
              <p className="text-muted text-xs">
                To publish: at least one image (with alt text), a short description, one
                specification, a photo on each of the first 3 feature tiles, and a published primary
                category.
              </p>
            </EditorSection>
            <EditorSection title="SEO">
              <CategoryAwareSeo categorySlugs={categorySlugs} seo={seo} />
            </EditorSection>
          </aside>
        </div>
      </EditorForm>
    </div>
  );
}

function usePrefix(categorySlugs: Record<number, string>) {
  const categoryId = useWatch({ name: "content.categoryId" }) as number | undefined;
  const slug = categoryId ? categorySlugs[categoryId] : undefined;
  return `${PRODUCTS_BASE}/${slug ?? "…"}/`;
}

function CategoryAwareBasics({ categorySlugs }: { categorySlugs: Record<number, string> }) {
  const prefix = usePrefix(categorySlugs);
  return (
    <>
      <FieldRenderer name="content.categoryId" schema={shape.categoryId} />
      <PageBasics
        urlPrefix={prefix}
        slugLocked={false}
        slugLockReason=""
        titleSchema={productTitleSchema}
      />
    </>
  );
}

function CategoryAwareSeo({
  categorySlugs,
  seo,
}: {
  categorySlugs: Record<number, string>;
  seo: SeoProps;
}) {
  return (
    <SeoPanel
      {...seo}
      pathForSlug={{ prefix: usePrefix(categorySlugs) }}
      fallbackField="content.shortDescription"
    />
  );
}
