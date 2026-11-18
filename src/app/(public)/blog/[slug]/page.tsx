import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PostView } from "@/components/site/blog/post-view";
import { JsonLd } from "@/components/site/json-ld";
import { blogCopy } from "@/content/blog";
import { env } from "@/config/env";
import { getBlogPostBySlug } from "@/db/queries/public/blog-posts";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { addHeadingIds, readingMinutes } from "@/lib/content/headings";
import { BLOG_BASE } from "@/lib/content/paths";
import { sanitizeRichText } from "@/lib/content/sanitize";
import { applyOverride, articleNode, breadcrumbNode, webPageNode } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/seo/metadata";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
import { formatBlogDate } from "@/lib/utils/format";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getBlogPostBySlug((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    seo: post,
    path: post.path,
    type: "article",
    descriptionFallbacks: [post.excerpt],
    imageIds: [post.ogImageId, post.featuredImageId],
  });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getBlogPostBySlug((await params).slug);
  if (!post) notFound();
  const [site, home, media, settings] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    getPublicMedia([post.featuredImageId, ...post.related.map((r) => r.featuredImageId)]),
    getPublicSettings(),
  ]);
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: "Blog", path: BLOG_BASE },
    { name: post.title, path: post.path },
  ];
  const img = (id: number | null | undefined, fallback = post.title) => {
    const m = id ? media[id] : undefined;
    return m ? { url: m.url, alt: m.alt || fallback } : null;
  };
  const clean = post.body ? sanitizeRichText(post.body) : "";
  const { html, toc } = addHeadingIds(clean);
  return (
    <>
      <JsonLd
        nodes={[
          ...siteNodes(site),
          webPageNode(site, { path: post.path, name: post.title }),
          applyOverride(
            articleNode(site, {
              path: post.path,
              headline: post.title,
              description: post.excerpt,
              imageUrls:
                post.featuredImageId && media[post.featuredImageId]
                  ? [media[post.featuredImageId].url]
                  : [],
              datePublished: post.publishedAt,
              dateModified: post.updatedAt,
            }),
            post.schemaOverride,
          ),
          breadcrumbNode(site, crumbs),
        ]}
      />
      <PostView
        title={post.title}
        homeName={crumbs[0].name}
        listName={crumbs[1].name}
        category={post.category}
        dateLabel={formatBlogDate(post.publishedAt)}
        dateTime={post.publishedAt?.toISOString() ?? null}
        minutes={readingMinutes(html)}
        author={post.authorName}
        excerpt={post.excerpt}
        cover={img(post.featuredImageId)}
        html={html}
        toc={toc}
        tags={post.tags}
        url={absoluteUrl(env.NEXT_PUBLIC_SITE_URL, post.path)}
        related={post.related.map((r) => ({
          href: r.path,
          title: r.title,
          excerpt: r.excerpt,
          category: r.category,
          dateLabel: formatBlogDate(r.publishedAt),
          image: img(r.featuredImageId, r.title),
        }))}
        whatsapp={{
          number: resolveContact(settings.contact).whatsappNumber,
          message: blogCopy.cta.postMessage(post.title),
        }}
      />
    </>
  );
}
