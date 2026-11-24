"use server";

import { updateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { CODED_PAGE_KEYS, type AuditAction, type CodedPageKey } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import { getPage, isPageSlugTaken, updateCodedPage } from "@/db/queries/pages";
import { releasePath } from "@/db/queries/redirects";
import { codedPagePath } from "@/lib/content/paths";
import { authorizeAction } from "@/lib/auth/guards";
import { hasRole } from "@/lib/auth/session";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { codedPageEditSchema } from "@/lib/validation/pages";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";

const isCodedKey = (key: string): key is CodedPageKey =>
  (CODED_PAGE_KEYS as readonly string[]).includes(key);

/**
 * authenticate → load (ids from the client are never trusted) → validate → publish
 * rules → write (+ slug 301) → revalidate → audit.
 */
export async function saveCodedPageAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const page = Number.isInteger(id) ? await getPage(id) : undefined;
  if (!page || !isCodedKey(page.key)) {
    return failure("This page no longer exists.");
  }
  const key = page.key;

  const parsed = codedPageEditSchema.safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }
  const input = parsed.data;
  const schedule = resolveSchedule(input, page);
  if ("error" in schedule) {
    return failure("Please fix the highlighted fields.", { scheduledFor: [schedule.error] });
  }

  // Slugs of coded pages are locked: admins may change them (with a 301), home never.
  const slugChanged = input.slug !== page.slug;
  if (slugChanged && (key === "home" || !hasRole(auth.user, ["admin"]))) {
    return failure("The URL of this page can't be changed.", {
      slug: [key === "home" ? "The home page URL is fixed." : "Only an admin can change this URL."],
    });
  }
  if (slugChanged && (await isPageSlugTaken(input.slug, id))) {
    return failure("Please fix the highlighted fields.", {
      slug: ["Another page already uses this URL"],
    });
  }

  const imageIds = new Set(
    [input.seo.ogImageId, input.featuredImageId].filter((v): v is number => typeof v === "number"),
  );
  if (goesLive(input.status) && imageIds.size > 0) {
    const problem = await mediaPublishProblem(imageIds);
    if (problem) return failure(problem);
  }

  const { status, scheduledFor, publishedAt } = schedule;
  const seo = seoColumnsFrom(input.seo);

  const redirect = slugChanged
    ? { from: codedPagePath(key, page.slug), to: codedPagePath(key, input.slug) }
    : null;

  const saved = await withUniqueFields(
    () =>
      updateCodedPage(
        id,
        {
          title: input.title,
          slug: input.slug,
          status,
          publishedAt,
          scheduledFor,
          featuredImageId: input.featuredImageId ?? null,
          seo,
        },
        redirect,
      ),
    { pages_slug_idx: ["slug", "Another page already uses this URL"] },
  );
  if (!saved.ok) return saved;
  const released = goesLive(status) && (await releasePath(codedPagePath(key, input.slug)));

  updateTag(CACHE_TAGS.pages);
  updateTag(CACHE_TAGS.page(page.slug));
  if (slugChanged) updateTag(CACHE_TAGS.page(input.slug));
  if (slugChanged || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = page.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "page",
    entityId: id,
    diff: shallowDiff(
      {
        title: page.title,
        slug: page.slug,
        status: page.status,
        scheduledFor: page.scheduledFor,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        canonicalUrl: page.canonicalUrl,
        ogTitle: page.ogTitle,
        ogDescription: page.ogDescription,
        ogImageId: page.ogImageId,
        robotsIndex: page.robotsIndex,
        robotsFollow: page.robotsFollow,
        focusKeyword: page.focusKeyword,
        secondaryKeywords: page.secondaryKeywords,
        featuredImageId: page.featuredImageId,
      },
      {
        title: input.title,
        slug: input.slug,
        status,
        scheduledFor,
        featuredImageId: input.featuredImageId ?? null,
        ...seo,
      },
    ),
  });
  return success();
}
