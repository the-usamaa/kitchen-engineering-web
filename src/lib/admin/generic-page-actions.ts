"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { AuditAction } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  createGenericPage,
  findSlugConflict,
  getPage,
  listChildren,
  softDeletePage,
  updateGenericPage,
  type PathRedirect,
} from "@/db/queries/pages";
import { releasePath } from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { genericPagePath } from "@/lib/content/paths";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { collectMediaIds } from "@/lib/forms/collect";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { genericPageEditSchema, newGenericPageSchema } from "@/lib/validation/pages";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";

const slugError = (conflict: "live" | "deleted") =>
  conflict === "live"
    ? "Another page already uses this URL"
    : "A deleted page used this URL; choose another so old links keep answering “gone”";

async function loadGeneric(id: number) {
  const page = Number.isInteger(id) ? await getPage(id) : undefined;
  return page?.kind === "generic" ? page : undefined;
}

export async function createGenericPageAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = newGenericPageSchema.safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }
  const conflict = await findSlugConflict(parsed.data.slug, null);
  if (conflict)
    return failure("Please fix the highlighted fields.", { slug: [slugError(conflict)] });

  const created = await withUniqueFields(
    () => createGenericPage({ ...parsed.data, authorId: auth.user.id }),
    { pages_slug_idx: ["slug", slugError("live")] },
  );
  if (!created.ok) return created;
  const id = created.value;
  updateTag(CACHE_TAGS.pages);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "page",
    entityId: id,
    diff: parsed.data,
  });
  redirect(`/admin/pages/${id}`);
}

export async function saveGenericPageAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const page = await loadGeneric(id);
  if (!page) return failure("This page no longer exists.");

  const parsed = genericPageEditSchema.safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }
  const input = parsed.data;
  const schedule = resolveSchedule(input, page);
  if ("error" in schedule) {
    return failure("Please fix the highlighted fields.", { scheduledFor: [schedule.error] });
  }

  if (input.slug !== page.slug) {
    const conflict = await findSlugConflict(input.slug, id);
    if (conflict)
      return failure("Please fix the highlighted fields.", { slug: [slugError(conflict)] });
  }

  // One level of nesting: the parent must be a live top-level generic page, and a page
  // that has children cannot itself become a child.
  const children = await listChildren(id);
  let parentSlug: string | null = null;
  if (input.parentId !== null) {
    const parent = await loadGeneric(input.parentId);
    if (!parent || parent.id === id || parent.parentId !== null) {
      return failure("Please fix the highlighted fields.", {
        parentId: ["Choose a top-level page"],
      });
    }
    if (children.length > 0) {
      return failure("Please fix the highlighted fields.", {
        parentId: ["This page has its own sub-pages, so it must stay at the top level"],
      });
    }
    parentSlug = parent.slug;
  }

  if (goesLive(input.status)) {
    const ids = collectMediaIds(genericPageEditSchema, input);
    const problem = await mediaPublishProblem(ids);
    if (problem) return failure(problem);
  }

  // Old URLs only need redirects if the page was ever public.
  const oldParent = page.parentId ? await loadGeneric(page.parentId) : undefined;
  const oldPath = genericPagePath(page.slug, oldParent?.slug);
  const newPath = genericPagePath(input.slug, parentSlug);
  const redirects: PathRedirect[] = [];
  if (page.publishedAt && oldPath !== newPath) {
    redirects.push({ from: oldPath, to: newPath });
    for (const child of children) {
      redirects.push({ from: `${oldPath}/${child.slug}`, to: `${newPath}/${child.slug}` });
    }
  }

  const sections = sanitizeRichTextFields(genericPageEditSchema.shape.sections, input.sections);
  const next = {
    title: input.title,
    slug: input.slug,
    parentId: input.parentId,
    heroHeading: input.heroHeading || null,
    heroSubheading: input.heroSubheading || null,
    heroImageId: input.heroImageId,
    status: schedule.status,
    publishedAt: schedule.publishedAt,
    scheduledFor: schedule.scheduledFor,
    sections,
    seo: seoColumnsFrom(input.seo),
  };
  const saved = await withUniqueFields(() => updateGenericPage(id, next, redirects), {
    pages_slug_idx: ["slug", slugError("live")],
  });
  if (!saved.ok) return saved;
  const released = goesLive(schedule.status) && (await releasePath(newPath));

  updateTag(CACHE_TAGS.pages);
  updateTag(CACHE_TAGS.page(page.slug));
  if (input.slug !== page.slug) updateTag(CACHE_TAGS.page(input.slug));
  if (redirects.length || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = page.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  const { seo: nextSeo, ...nextRest } = next;
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "page",
    entityId: id,
    diff: shallowDiff(
      {
        title: page.title,
        slug: page.slug,
        parentId: page.parentId,
        heroHeading: page.heroHeading,
        heroSubheading: page.heroSubheading,
        heroImageId: page.heroImageId,
        status: page.status,
        publishedAt: page.publishedAt,
        scheduledFor: page.scheduledFor,
        sections: page.sections,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        canonicalUrl: page.canonicalUrl,
        ogTitle: page.ogTitle,
        ogDescription: page.ogDescription,
        ogImageId: page.ogImageId,
        robotsIndex: page.robotsIndex,
        robotsFollow: page.robotsFollow,
        focusKeyword: page.focusKeyword,
      },
      { ...nextRest, ...nextSeo },
    ),
  });
  return success();
}

export async function deleteGenericPageAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const page = await loadGeneric(id);
  if (!page) return failure("This page no longer exists.");

  // Children move to the top level; if they were public, their old URLs redirect.
  const children = await listChildren(id);
  const childRedirects: PathRedirect[] = page.publishedAt
    ? children.map((c) => ({
        from: genericPagePath(c.slug, page.slug),
        to: genericPagePath(c.slug),
      }))
    : [];
  const parent = page.parentId ? await getPage(page.parentId) : undefined;
  const gonePath = page.publishedAt ? genericPagePath(page.slug, parent?.slug) : null;
  await softDeletePage(id, childRedirects, gonePath);

  updateTag(CACHE_TAGS.pages);
  updateTag(CACHE_TAGS.page(page.slug));
  for (const child of children) updateTag(CACHE_TAGS.page(child.slug));
  if (childRedirects.length || gonePath) updateTag(CACHE_TAGS.redirects);
  await recordAudit({ userId: auth.user.id, action: "delete", entity: "page", entityId: id });
  redirect("/admin/pages?deleted=1");
}
