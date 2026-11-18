"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { AuditAction } from "@/config/constants";
import { recordAudit } from "@/db/queries/audit";
import {
  createBlogPost,
  findBlogPostSlugConflict,
  getBlogPost,
  softDeleteBlogPost,
  updateBlogPost,
} from "@/db/queries/blog-posts";
import { releasePath } from "@/db/queries/redirects";
import { authorizeAction } from "@/lib/auth/guards";
import { blogPostPath } from "@/lib/content/paths";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { collectMediaIds } from "@/lib/forms/collect";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import {
  blogPostContentSchema,
  blogPostEditSchema,
  blogPostPublishProblems,
  newBlogPostSchema,
} from "@/lib/validation/blog-post";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { goesLive, resolveSchedule } from "@/lib/validation/schedule";
import { shallowDiff } from "./diff";
import { mediaPublishProblem, seoColumnsFrom } from "./publish-rules";
import { withUniqueFields } from "./unique";

const FIX = "Please fix the highlighted fields.";
const slugError = (conflict: "live" | "deleted") =>
  conflict === "live"
    ? "Another post already uses this URL"
    : "A deleted post used this URL; choose another";

export async function createBlogPostAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = newBlogPostSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const conflict = await findBlogPostSlugConflict(parsed.data.slug, null);
  if (conflict) return failure(FIX, { slug: [slugError(conflict)] });

  const created = await withUniqueFields(
    () => createBlogPost({ ...parsed.data, authorId: auth.user.id }),
    { blog_posts_slug_idx: ["slug", slugError("live")] },
  );
  if (!created.ok) return created;
  const id = created.value;
  updateTag(CACHE_TAGS.blogPosts);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "blog_post",
    entityId: id,
    diff: parsed.data,
  });
  redirect(`/admin/blog/${id}`);
}

export async function saveBlogPostAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const post = Number.isInteger(id) ? await getBlogPost(id) : undefined;
  if (!post) return failure("This post no longer exists.");

  const parsed = blogPostEditSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const input = parsed.data;
  const content = input.content;
  const schedule = resolveSchedule(input, post);
  if ("error" in schedule) return failure(FIX, { scheduledFor: [schedule.error] });

  if (input.slug !== post.slug) {
    const conflict = await findBlogPostSlugConflict(input.slug, id);
    if (conflict) return failure(FIX, { slug: [slugError(conflict)] });
  }

  if (goesLive(input.status)) {
    const problems = blogPostPublishProblems(content);
    if (Object.keys(problems).length) {
      return failure("This post isn't ready to publish yet.", problems);
    }
    const ids = collectMediaIds(blogPostContentSchema, content);
    if (input.seo.ogImageId) ids.add(input.seo.ogImageId);
    const problem = await mediaPublishProblem(ids);
    if (problem) return failure(problem);
  }

  const clean = sanitizeRichTextFields(blogPostContentSchema, content);
  const next = {
    title: input.title,
    slug: input.slug,
    status: schedule.status,
    publishedAt: schedule.publishedAt,
    scheduledFor: schedule.scheduledFor,
    excerpt: clean.excerpt || null,
    body: clean.body || null,
    category: clean.category || null,
    tags: clean.tags,
    featuredImageId: clean.featuredImageId,
    authorName: clean.authorName || null,
    // A post is never related to itself.
    relatedPostIds: clean.relatedPostIds.filter((rid) => rid !== id),
    featured: clean.featured,
    ...seoColumnsFrom(input.seo),
  };

  const redirectPaths =
    post.publishedAt && input.slug !== post.slug
      ? { from: blogPostPath(post.slug), to: blogPostPath(input.slug) }
      : null;
  const saved = await withUniqueFields(() => updateBlogPost(id, next, redirectPaths), {
    blog_posts_slug_idx: ["slug", slugError("live")],
  });
  if (!saved.ok) return saved;
  const released = goesLive(schedule.status) && (await releasePath(blogPostPath(input.slug)));

  updateTag(CACHE_TAGS.blogPosts);
  updateTag(CACHE_TAGS.blogPost(post.slug));
  if (input.slug !== post.slug) updateTag(CACHE_TAGS.blogPost(input.slug));
  if (redirectPaths || released) updateTag(CACHE_TAGS.redirects);

  const wasLive = post.status === "published";
  const action: AuditAction =
    schedule.status === "published" && !wasLive
      ? "publish"
      : wasLive && schedule.status !== "published"
        ? "unpublish"
        : "update";
  // Compare exactly the columns this save writes.
  const before = Object.fromEntries(
    Object.keys(next).map((key) => [key, post[key as keyof typeof post]]),
  );
  await recordAudit({
    userId: auth.user.id,
    action,
    entity: "blog_post",
    entityId: id,
    diff: shallowDiff(before, next),
  });
  return success();
}

export async function deleteBlogPostAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const post = Number.isInteger(id) ? await getBlogPost(id) : undefined;
  if (!post) return failure("This post no longer exists.");

  const gonePath = post.publishedAt ? blogPostPath(post.slug) : null;
  await softDeleteBlogPost(id, gonePath);
  updateTag(CACHE_TAGS.blogPosts);
  updateTag(CACHE_TAGS.blogPost(post.slug));
  if (gonePath) updateTag(CACHE_TAGS.redirects);
  await recordAudit({ userId: auth.user.id, action: "delete", entity: "blog_post", entityId: id });
  redirect("/admin/blog?deleted=1");
}
