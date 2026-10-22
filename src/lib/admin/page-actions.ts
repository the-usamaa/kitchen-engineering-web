"use server";

import { updateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { CODED_PAGE_KEYS, type AuditAction, type CodedPageKey } from "@/config/constants";
import { pageFieldSchemas } from "@/config/page-fields";
import { recordAudit } from "@/db/queries/audit";
import { getMediaByIds } from "@/db/queries/media";
import { getPage, isPageSlugTaken, updateCodedPage } from "@/db/queries/pages";
import { codedPagePath } from "@/lib/content/paths";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { authorizeAction } from "@/lib/auth/guards";
import { hasRole } from "@/lib/auth/session";
import { collectMediaIds } from "@/lib/forms/collect";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { pktInputToDate } from "@/lib/utils/datetime";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { codedPageEditSchema } from "@/lib/validation/pages";
import { shallowDiff } from "./diff";

const isCodedKey = (key: string | null): key is CodedPageKey =>
  key !== null && (CODED_PAGE_KEYS as readonly string[]).includes(key);

/**
 * authenticate → load (ids from the client are never trusted) → validate → publish
 * rules → sanitize → write (+ slug 301) → revalidate → audit.
 */
export async function saveCodedPageAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const page = Number.isInteger(id) ? await getPage(id) : undefined;
  if (!page || page.kind !== "coded" || !isCodedKey(page.key)) {
    return failure("This page no longer exists.");
  }
  const key = page.key;

  const parsed = codedPageEditSchema(key).safeParse(values);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error));
  }
  const input = parsed.data;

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

  const isGoingLive = input.status === "published" || input.status === "scheduled";
  if (isGoingLive) {
    const ids = collectMediaIds(pageFieldSchemas[key], input.fields);
    if (input.seo.ogImageId) ids.add(input.seo.ogImageId);
    const found = await getMediaByIds([...ids]);
    const missing = ids.size - found.length;
    const noAlt = found.filter((m) => m.mime.startsWith("image/") && !m.altText?.trim());
    if (missing > 0)
      return failure(
        "Some selected images have been deleted. Choose them again before publishing.",
      );
    if (noAlt.length > 0) {
      return failure(
        `Add alt text in the media library before publishing: ${noAlt.map((m) => m.originalFilename).join(", ")}.`,
      );
    }
  }

  const fields = sanitizeRichTextFields(pageFieldSchemas[key], input.fields);
  const scheduledFor = input.status === "scheduled" ? pktInputToDate(input.scheduledFor) : null;
  const publishedAt =
    input.status === "published" ? (page.publishedAt ?? new Date()) : page.publishedAt;
  const seo = {
    seoTitle: input.seo.seoTitle || null,
    seoDescription: input.seo.seoDescription || null,
    canonicalUrl: input.seo.canonicalUrl || null,
    ogTitle: input.seo.ogTitle || null,
    ogDescription: input.seo.ogDescription || null,
    ogImageId: input.seo.ogImageId ?? null,
    robotsIndex: input.seo.robotsIndex,
    robotsFollow: input.seo.robotsFollow,
    focusKeyword: input.seo.focusKeyword || null,
  };

  const redirect = slugChanged
    ? { from: codedPagePath(key, page.slug), to: codedPagePath(key, input.slug) }
    : null;

  await updateCodedPage(
    id,
    {
      title: input.title,
      slug: input.slug,
      status: input.status,
      publishedAt,
      scheduledFor,
      fields,
      seo,
    },
    redirect,
  );

  updateTag(CACHE_TAGS.pages);
  updateTag(CACHE_TAGS.page(page.slug));
  if (slugChanged) {
    updateTag(CACHE_TAGS.page(input.slug));
    updateTag(CACHE_TAGS.redirects);
  }

  const wasLive = page.status === "published";
  const action: AuditAction =
    input.status === "published" && !wasLive
      ? "publish"
      : wasLive && input.status !== "published"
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
        fields: page.fields,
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
      { title: input.title, slug: input.slug, status: input.status, scheduledFor, fields, ...seo },
    ),
  });
  return success();
}
