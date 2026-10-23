"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { AuditAction } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  countCategoryDependants,
  countPublishedProductsInCategory,
  createCategory,
  findCategorySlugConflict,
  getCategory,
  listProductSlugsInCategory,
  softDeleteCategory,
  updateCategory,
} from "@/db/queries/catalogue";
import { releasePath } from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { categoryPath, productPath } from "@/lib/content/paths";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { categoryEditSchema, newCategorySchema } from "@/lib/validation/catalogue";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";

const FIX = "Please fix the highlighted fields.";
const slugError = (conflict: "live" | "deleted") =>
  conflict === "live"
    ? "Another category already uses this URL"
    : "A deleted category used this URL; choose another";

export async function createCategoryAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = newCategorySchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const conflict = await findCategorySlugConflict(parsed.data.slug, null);
  if (conflict) return failure(FIX, { slug: [slugError(conflict)] });

  const created = await withUniqueFields(
    () =>
      createCategory({ name: parsed.data.title, slug: parsed.data.slug, authorId: auth.user.id }),
    { product_categories_slug_idx: ["slug", slugError("live")] },
  );
  if (!created.ok) return created;
  const id = created.value;
  updateTag(CACHE_TAGS.categories);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "category",
    entityId: id,
    diff: parsed.data,
  });
  redirect(`/admin/categories/${id}`);
}

export async function saveCategoryAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const category = Number.isInteger(id) ? await getCategory(id) : undefined;
  if (!category) return failure("This category no longer exists.");

  const parsed = categoryEditSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const input = parsed.data;
  const { parentId } = input.content;
  const schedule = resolveSchedule(input, category);
  if ("error" in schedule) return failure(FIX, { scheduledFor: [schedule.error] });

  if (input.slug !== category.slug) {
    const conflict = await findCategorySlugConflict(input.slug, id);
    if (conflict) return failure(FIX, { slug: [slugError(conflict)] });
  }

  // Two levels at most: the parent must be top-level, and a parent can't become a child.
  if (parentId !== null) {
    const parent = await getCategory(parentId);
    if (!parent || parent.id === id || parent.parentId !== null) {
      return failure(FIX, { "content.parentId": ["Choose a top-level category"] });
    }
    const { subcategories } = await countCategoryDependants(id);
    if (subcategories > 0) {
      return failure(FIX, {
        "content.parentId": ["This category has sub-categories, so it must stay top-level"],
      });
    }
  }

  if (goesLive(schedule.status)) {
    const ids = new Set<number>();
    if (input.content.imageId) ids.add(input.content.imageId);
    if (input.seo.ogImageId) ids.add(input.seo.ogImageId);
    const problem = await mediaPublishProblem(ids);
    if (problem) return failure(problem);
  }
  if (category.status === "published" && schedule.status !== "published") {
    // Published products need a published category page to be reachable (scheduled isn't).
    const live = await countPublishedProductsInCategory(id);
    if (live > 0) {
      return failure(`Unpublish or move this category's ${live} published product(s) first.`);
    }
  }

  // Category and product URLs both contain the category slug.
  const redirects: { from: string; to: string }[] = [];
  if (category.publishedAt && input.slug !== category.slug) {
    redirects.push({ from: categoryPath(category.slug), to: categoryPath(input.slug) });
    for (const product of await listProductSlugsInCategory(id)) {
      if (product.publishedAt) {
        redirects.push({
          from: productPath(category.slug, product.slug),
          to: productPath(input.slug, product.slug),
        });
      }
    }
  }

  const next = {
    name: input.title,
    slug: input.slug,
    status: schedule.status,
    publishedAt: schedule.publishedAt,
    scheduledFor: schedule.scheduledFor,
    parentId,
    description: input.content.description || null,
    imageId: input.content.imageId,
    sortOrder: input.content.sortOrder,
    ...seoColumnsFrom(input.seo),
  };
  const saved = await withUniqueFields(() => updateCategory(id, next, redirects), {
    product_categories_slug_idx: ["slug", slugError("live")],
  });
  if (!saved.ok) return saved;
  const released = goesLive(schedule.status) && (await releasePath(categoryPath(input.slug)));

  updateTag(CACHE_TAGS.categories);
  updateTag(CACHE_TAGS.products);
  if (redirects.length || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = category.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  const before = Object.fromEntries(
    Object.keys(next).map((k) => [k, category[k as keyof typeof category]]),
  );
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "category",
    entityId: id,
    diff: shallowDiff(before, next),
  });
  return success();
}

export async function deleteCategoryAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const category = Number.isInteger(id) ? await getCategory(id) : undefined;
  if (!category) return failure("This category no longer exists.");

  const { subcategories, primaryProducts } = await countCategoryDependants(id);
  if (subcategories || primaryProducts) {
    const parts = [
      subcategories ? `${subcategories} sub-categor${subcategories === 1 ? "y" : "ies"}` : null,
      primaryProducts ? `${primaryProducts} product(s) whose main category it is` : null,
    ].filter(Boolean);
    return failure(`Move or delete its ${parts.join(" and ")} first.`);
  }

  const gonePath = category.publishedAt ? categoryPath(category.slug) : null;
  await softDeleteCategory(id, gonePath);
  if (gonePath) updateTag(CACHE_TAGS.redirects);
  updateTag(CACHE_TAGS.categories);
  updateTag(CACHE_TAGS.products);
  await recordAudit({ userId: auth.user.id, action: "delete", entity: "category", entityId: id });
  redirect("/admin/categories?deleted=1");
}
