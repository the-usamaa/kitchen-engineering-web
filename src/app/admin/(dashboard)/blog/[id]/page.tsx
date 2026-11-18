import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPostEditor } from "@/components/admin/content/blog-post-editor";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { env } from "@/config/env";
import { getBlogPost } from "@/db/queries/blog-posts";
import { listOtherTitles } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { deleteBlogPostAction } from "@/lib/admin/blog-post-actions";
import { seoFormValues } from "@/lib/admin/seo-context";
import { requireUser } from "@/lib/auth/session";
import { normalizeTitle, resolveTitle } from "@/lib/seo/fallbacks";
import { dateToPktInput } from "@/lib/utils/datetime";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditBlogPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const post = Number.isInteger(id) ? await getBlogPost(id) : undefined;
  if (!post) notFound();

  const [general, seoDefaults, others] = await Promise.all([
    getSettingForEdit("general"),
    getSettingForEdit("seoDefaults"),
    listOtherTitles({ entity: "blogPost", id }),
  ]);

  const values = {
    title: post.title,
    slug: post.slug,
    status: post.status,
    scheduledFor: dateToPktInput(post.scheduledFor),
    content: {
      excerpt: post.excerpt ?? "",
      featuredImageId: post.featuredImageId,
      body: post.body ?? "",
      category: post.category ?? "",
      tags: post.tags,
      authorName: post.authorName ?? "",
      relatedPostIds: post.relatedPostIds,
      featured: post.featured,
    },
    seo: seoFormValues(post),
  };

  return (
    <>
      <PageHeader
        title={post.title}
        description="Blog post"
        actions={
          <>
            <StatusBadge status={post.status} />
            <ConfirmDeleteButton
              action={deleteBlogPostAction.bind(null, post.id)}
              title="Delete this post?"
              description="It disappears from the site and the dashboard. Its URL stays reserved so old links report it as gone."
            />
          </>
        }
      />
      <BlogPostEditor
        id={post.id}
        values={values}
        publishedAt={post.publishedAt?.toISOString() ?? null}
        seo={{
          siteUrl: env.NEXT_PUBLIC_SITE_URL,
          titleTemplate: general.titleTemplate,
          fallbackDescription: seoDefaults.defaultDescription,
          takenTitles: others.map((o) =>
            normalizeTitle(
              resolveTitle({
                seoTitle: o.seoTitle,
                title: o.title,
                template: general.titleTemplate,
              }),
            ),
          ),
        }}
      />
    </>
  );
}
