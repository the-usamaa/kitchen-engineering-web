"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { AuditAction } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  categoriesByIds,
  createProduct,
  findProductSlugConflict,
  getCategory,
  getProduct,
  isSkuTaken,
  softDeleteProduct,
  updateProduct,
} from "@/db/queries/catalogue";
import { releasePath } from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { productPath } from "@/lib/content/paths";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { collectMediaIds } from "@/lib/forms/collect";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import {
  newProductSchema,
  productContentSchema,
  productEditSchema,
  productPublishProblems,
} from "@/lib/validation/catalogue";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";

const FIX = "Please fix the highlighted fields.";
const slugError = (conflict: "live" | "deleted") =>
  conflict === "live"
    ? "Other equipment already uses this URL"
    : "Deleted equipment used this URL; choose another";

export async function createProductAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = newProductSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const conflict = await findProductSlugConflict(parsed.data.slug, null);
  if (conflict) return failure(FIX, { slug: [slugError(conflict)] });

  const created = await withUniqueFields(
    () => createProduct({ ...parsed.data, authorId: auth.user.id }),
    { products_slug_idx: ["slug", slugError("live")] },
  );
  if (!created.ok) return created;
  const id = created.value;
  if (id === null) return failure("Create an equipment category first.");
  updateTag(CACHE_TAGS.products);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "product",
    entityId: id,
    diff: parsed.data,
  });
  redirect(`/admin/products/${id}`);
}

export async function saveProductAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const product = Number.isInteger(id) ? await getProduct(id) : undefined;
  if (!product) return failure("This equipment no longer exists.");

  const parsed = productEditSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const input = parsed.data;
  const content = input.content;
  const schedule = resolveSchedule(input, product);
  if ("error" in schedule) return failure(FIX, { scheduledFor: [schedule.error] });

  if (input.slug !== product.slug) {
    const conflict = await findProductSlugConflict(input.slug, id);
    if (conflict) return failure(FIX, { slug: [slugError(conflict)] });
  }
  if (content.sku && (await isSkuTaken(content.sku, id))) {
    return failure(FIX, { "content.sku": ["Other equipment already has this SKU"] });
  }

  // Ids from the client are never trusted: the categories must exist and be live.
  const category = await getCategory(content.categoryId);
  if (!category) return failure(FIX, { "content.categoryId": ["Choose a category"] });
  const extraIds = [...new Set(content.extraCategoryIds)].filter(
    (cid) => cid !== content.categoryId,
  );
  const extras = await categoriesByIds(extraIds);
  if (extras.length !== extraIds.length) {
    return failure(FIX, {
      "content.extraCategoryIds": ["One of these categories no longer exists"],
    });
  }

  if (goesLive(schedule.status)) {
    const problems = productPublishProblems(content);
    if (category.status !== "published") {
      problems["content.categoryId"] = ["Publish this category first, or choose a published one"];
    }
    if (Object.keys(problems).length)
      return failure("This equipment isn't ready to publish yet.", problems);
    const ids = collectMediaIds(productContentSchema, content);
    if (input.seo.ogImageId) ids.add(input.seo.ogImageId);
    const problem = await mediaPublishProblem(ids);
    if (problem) return failure(problem);
  }

  // The URL contains both the category slug and the product slug.
  const oldCategory =
    product.categoryId === category.id ? category : await getCategory(product.categoryId);
  const oldPath = oldCategory ? productPath(oldCategory.slug, product.slug) : null;
  const newPath = productPath(category.slug, input.slug);
  const redirects =
    product.publishedAt && oldPath && oldPath !== newPath ? [{ from: oldPath, to: newPath }] : [];

  const clean = sanitizeRichTextFields(productContentSchema, content);
  const next = {
    title: input.title,
    slug: input.slug,
    status: schedule.status,
    publishedAt: schedule.publishedAt,
    scheduledFor: schedule.scheduledFor,
    categoryId: category.id,
    sku: clean.sku || null,
    brand: clean.brand || null,
    model: clean.model || null,
    shortDescription: clean.shortDescription || null,
    description: clean.description || null,
    imageIds: clean.imageIds,
    overviewHeading: clean.overviewHeading || null,
    overviewIntro: clean.overviewIntro || null,
    features: clean.features,
    specifications: clean.specifications.map(({ highlight, ...row }) =>
      highlight ? { ...row, highlight } : row,
    ),
    widthMm: clean.widthMm,
    depthMm: clean.depthMm,
    heightMm: clean.heightMm,
    weightKg: clean.weightKg,
    dimensionImageId: clean.dimensionImageId,
    documentIds: clean.documentIds,
    priceDisplay: clean.priceDisplay,
    priceMin: clean.priceMin,
    priceMax: clean.priceMax,
    availability: clean.availability,
    ctaMode: clean.ctaMode,
    externalUrl: clean.ctaMode === "buy_link" ? clean.externalUrl : null,
    relatedProductIds: clean.relatedProductIds.filter((rid) => rid !== id),
    businessTypes: clean.businessTypes,
    powerSource: clean.powerSource,
    featured: clean.featured,
    sortOrder: clean.sortOrder,
    ...seoColumnsFrom(input.seo),
  };
  const saved = await withUniqueFields(() => updateProduct(id, next, extraIds, redirects), {
    products_slug_idx: ["slug", slugError("live")],
    products_sku_unique: ["content.sku", "Other equipment already has this SKU"],
  });
  if (!saved.ok) return saved;
  const released = goesLive(schedule.status) && (await releasePath(newPath));

  updateTag(CACHE_TAGS.products);
  updateTag(CACHE_TAGS.product(product.slug));
  if (input.slug !== product.slug) updateTag(CACHE_TAGS.product(input.slug));
  updateTag(CACHE_TAGS.categories);
  if (redirects.length || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = product.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  const before = {
    ...Object.fromEntries(Object.keys(next).map((k) => [k, product[k as keyof typeof product]])),
    extraCategoryIds: product.extraCategoryIds,
  };
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "product",
    entityId: id,
    diff: shallowDiff(before, { ...next, extraCategoryIds: extraIds }),
  });
  return success();
}

export async function deleteProductAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const product = Number.isInteger(id) ? await getProduct(id) : undefined;
  if (!product) return failure("This equipment no longer exists.");

  const category = product.publishedAt ? await getCategory(product.categoryId) : undefined;
  const gonePath = category ? productPath(category.slug, product.slug) : null;
  await softDeleteProduct(id, gonePath);
  if (gonePath) updateTag(CACHE_TAGS.redirects);
  updateTag(CACHE_TAGS.products);
  updateTag(CACHE_TAGS.product(product.slug));
  updateTag(CACHE_TAGS.categories);
  await recordAudit({
    userId: auth.user.id,
    action: "delete",
    entity: "product",
    entityId: id,
    diff: { sku: product.sku },
  });
  redirect("/admin/products?deleted=1");
}
