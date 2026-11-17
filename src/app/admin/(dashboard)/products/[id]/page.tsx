import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductEditor } from "@/components/admin/catalogue/product-editor";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { getProduct, listCategoryTree } from "@/db/queries/catalogue";
import { deleteProductAction } from "@/lib/admin/product-actions";
import { loadSeoContext, seoFormValues } from "@/lib/admin/seo-context";
import { requireUser } from "@/lib/auth/session";
import { dateToPktInput } from "@/lib/utils/datetime";
import { normalizeFeatures } from "@/lib/validation/catalogue";

export const metadata: Metadata = { title: "Edit equipment" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const product = Number.isInteger(id) ? await getProduct(id) : undefined;
  if (!product) notFound();

  const [categories, seo] = await Promise.all([
    listCategoryTree(),
    loadSeoContext({ entity: "product", id }),
  ]);

  return (
    <>
      <PageHeader
        title={product.title}
        description={product.sku ? `Equipment · SKU ${product.sku}` : "Equipment"}
        actions={
          <>
            <StatusBadge status={product.status} />
            <ConfirmDeleteButton
              action={deleteProductAction.bind(null, product.id)}
              title="Delete this equipment?"
              description="It disappears from the site and the dashboard, and its SKU becomes free to reuse. Its URL stays reserved so old links report it as gone."
            />
          </>
        }
      />
      <ProductEditor
        id={product.id}
        values={{
          title: product.title,
          slug: product.slug,
          status: product.status,
          scheduledFor: dateToPktInput(product.scheduledFor),
          content: {
            categoryId: product.categoryId,
            extraCategoryIds: product.extraCategoryIds,
            sku: product.sku ?? "",
            brand: product.brand ?? "",
            model: product.model ?? "",
            shortDescription: product.shortDescription ?? "",
            description: product.description ?? "",
            imageIds: product.imageIds,
            overviewHeading: product.overviewHeading ?? "",
            overviewIntro: product.overviewIntro ?? "",
            features: normalizeFeatures(product.features),
            specifications: product.specifications.map((row) => ({
              ...row,
              highlight: row.highlight ?? false,
            })),
            widthMm: product.widthMm,
            depthMm: product.depthMm,
            heightMm: product.heightMm,
            weightKg: product.weightKg,
            dimensionImageId: product.dimensionImageId,
            documentIds: product.documentIds,
            priceDisplay: product.priceDisplay,
            priceMin: product.priceMin,
            priceMax: product.priceMax,
            availability: product.availability,
            ctaMode: product.ctaMode,
            externalUrl: product.externalUrl,
            relatedProductIds: product.relatedProductIds,
            businessTypes: product.businessTypes,
            powerSource: product.powerSource,
            featured: product.featured,
            sortOrder: product.sortOrder,
          },
          seo: seoFormValues(product),
        }}
        categorySlugs={Object.fromEntries(categories.map((c) => [c.id, c.slug]))}
        publishedAt={product.publishedAt?.toISOString() ?? null}
        seo={seo}
      />
    </>
  );
}
