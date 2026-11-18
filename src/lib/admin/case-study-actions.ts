"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { AuditAction } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  createCaseStudy,
  findCaseStudySlugConflict,
  getCaseStudy,
  softDeleteCaseStudy,
  updateCaseStudy,
} from "@/db/queries/case-studies";
import { releasePath } from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { caseStudyPath } from "@/lib/content/paths";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { collectMediaIds } from "@/lib/forms/collect";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import {
  caseStudyContentSchema,
  caseStudyEditSchema,
  caseStudyPublishProblems,
  newCaseStudySchema,
} from "@/lib/validation/case-study";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";

const FIX = "Please fix the highlighted fields.";
const slugError = (conflict: "live" | "deleted") =>
  conflict === "live"
    ? "Another case study already uses this URL"
    : "A deleted case study used this URL; choose another";

export async function createCaseStudyAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = newCaseStudySchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const conflict = await findCaseStudySlugConflict(parsed.data.slug, null);
  if (conflict) return failure(FIX, { slug: [slugError(conflict)] });

  const created = await withUniqueFields(
    () => createCaseStudy({ ...parsed.data, authorId: auth.user.id }),
    { case_studies_slug_idx: ["slug", slugError("live")] },
  );
  if (!created.ok) return created;
  const id = created.value;
  updateTag(CACHE_TAGS.caseStudies);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "case_study",
    entityId: id,
    diff: parsed.data,
  });
  redirect(`/admin/case-studies/${id}`);
}

export async function saveCaseStudyAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const study = Number.isInteger(id) ? await getCaseStudy(id) : undefined;
  if (!study) return failure("This case study no longer exists.");

  const parsed = caseStudyEditSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const input = parsed.data;
  const content = input.content;
  const schedule = resolveSchedule(input, study);
  if ("error" in schedule) return failure(FIX, { scheduledFor: [schedule.error] });

  if (input.slug !== study.slug) {
    const conflict = await findCaseStudySlugConflict(input.slug, id);
    if (conflict) return failure(FIX, { slug: [slugError(conflict)] });
  }

  if (goesLive(input.status)) {
    const problems = caseStudyPublishProblems(content);
    if (Object.keys(problems).length) {
      return failure("This case study isn't ready to publish yet.", problems);
    }
    const ids = collectMediaIds(caseStudyContentSchema, content);
    if (input.seo.ogImageId) ids.add(input.seo.ogImageId);
    const problem = await mediaPublishProblem(ids);
    if (problem) return failure(problem);
  }

  const clean = sanitizeRichTextFields(caseStudyContentSchema, content);
  const next = {
    title: input.title,
    slug: input.slug,
    status: schedule.status,
    publishedAt: schedule.publishedAt,
    scheduledFor: schedule.scheduledFor,
    summary: clean.summary || null,
    clientName: clean.clientName || null,
    clientLogoId: clean.clientLogoId,
    industry: clean.industry || null,
    location: clean.location || null,
    projectDate: clean.projectDate ? new Date(`${clean.projectDate}T00:00:00+05:00`) : null,
    duration: clean.duration || null,
    featuredImageId: clean.featuredImageId,
    challenge: clean.challenge || null,
    solution: clean.solution || null,
    results: clean.results || null,
    metrics: clean.metrics,
    servicesProvided: clean.servicesProvided,
    chapters: clean.chapters,
    beforeImageId: clean.beforeImageId,
    afterImageId: clean.afterImageId,
    galleryIds: clean.galleryIds,
    testimonialQuote: clean.testimonialQuote || null,
    testimonialAuthor: clean.testimonialAuthor || null,
    testimonialRole: clean.testimonialRole || null,
    testimonialVideoUrl: clean.testimonialVideoUrl || null,
    testimonialImageId: clean.testimonialImageId,
    // A case study is never related to itself.
    relatedCaseStudyIds: clean.relatedCaseStudyIds.filter((rid) => rid !== id),
    featured: clean.featured,
    sortOrder: clean.sortOrder,
    ...seoColumnsFrom(input.seo),
  };

  const redirectPaths =
    study.publishedAt && input.slug !== study.slug
      ? { from: caseStudyPath(study.slug), to: caseStudyPath(input.slug) }
      : null;
  const saved = await withUniqueFields(() => updateCaseStudy(id, next, redirectPaths), {
    case_studies_slug_idx: ["slug", slugError("live")],
  });
  if (!saved.ok) return saved;
  const released = goesLive(schedule.status) && (await releasePath(caseStudyPath(input.slug)));

  updateTag(CACHE_TAGS.caseStudies);
  updateTag(CACHE_TAGS.caseStudy(study.slug));
  if (input.slug !== study.slug) updateTag(CACHE_TAGS.caseStudy(input.slug));
  if (redirectPaths || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = study.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  // Compare exactly the columns this save writes.
  const before = Object.fromEntries(
    Object.keys(next).map((key) => [key, study[key as keyof typeof study]]),
  );
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "case_study",
    entityId: id,
    diff: shallowDiff(before, next),
  });
  return success();
}

export async function deleteCaseStudyAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const study = Number.isInteger(id) ? await getCaseStudy(id) : undefined;
  if (!study) return failure("This case study no longer exists.");

  const gonePath = study.publishedAt ? caseStudyPath(study.slug) : null;
  await softDeleteCaseStudy(id, gonePath);
  updateTag(CACHE_TAGS.caseStudies);
  updateTag(CACHE_TAGS.caseStudy(study.slug));
  if (gonePath) updateTag(CACHE_TAGS.redirects);
  await recordAudit({ userId: auth.user.id, action: "delete", entity: "case_study", entityId: id });
  redirect("/admin/case-studies?deleted=1");
}
