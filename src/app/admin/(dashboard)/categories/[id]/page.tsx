import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryEditor } from "@/components/admin/catalogue/category-editor";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  countCategoryDependants,
  getCategory,
  listTopLevelCategories,
} from "@/db/queries/catalogue";
import { deleteCategoryAction } from "@/lib/admin/category-actions";
import { loadSeoContext, seoFormValues } from "@/lib/admin/seo-context";
import { requireUser } from "@/lib/auth/session";
import { dateToPktInput } from "@/lib/utils/datetime";

export const metadata: Metadata = { title: "Edit category" };

export default async function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const category = Number.isInteger(id) ? await getCategory(id) : undefined;
  if (!category) notFound();

  const [parents, dependants, seo] = await Promise.all([
    listTopLevelCategories(id),
    countCategoryDependants(id),
    loadSeoContext({ entity: "category", id }),
  ]);
  const blocked = dependants.subcategories + dependants.primaryProducts > 0;

  return (
    <>
      <PageHeader
        title={category.name}
        description="Equipment category"
        actions={
          <>
            <StatusBadge status={category.status} />
            <ConfirmDeleteButton
              action={deleteCategoryAction.bind(null, category.id)}
              title="Delete this category?"
              description={
                blocked
                  ? "It still has sub-categories or equipment whose main category it is; you'll be asked to move them first."
                  : "It disappears from the site and the dashboard. Its URL stays reserved so old links report it as gone."
              }
            />
          </>
        }
      />
      <CategoryEditor
        id={category.id}
        values={{
          title: category.name,
          slug: category.slug,
          status: category.status,
          scheduledFor: dateToPktInput(category.scheduledFor),
          content: {
            parentId: category.parentId,
            description: category.description ?? "",
            imageId: category.imageId,
            sortOrder: category.sortOrder,
          },
          seo: seoFormValues(category),
        }}
        parents={parents}
        hasChildren={dependants.subcategories > 0}
        publishedAt={category.publishedAt?.toISOString() ?? null}
        seo={seo}
      />
    </>
  );
}
