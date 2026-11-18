import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { BlogArchiveView } from "@/components/site/blog/archive-view";
import { JsonLd } from "@/components/site/json-ld";
import { blogCopy } from "@/content/blog";
import { listBlogCategories, listPublicBlogPosts } from "@/db/queries/public/blog-posts";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { BLOG_BASE } from "@/lib/content/paths";
import { breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
import { formatBlogDate } from "@/lib/utils/format";
import { pageParam } from "@/lib/utils/search-params";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const TITLE = "Commercial kitchen advice and guides";
const DESCRIPTION =
  "Practical guides on commercial kitchen design, ventilation, equipment and maintenance from Kitchen Engineering, Karachi.";

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const pagedPath = (page: number) => (page > 1 ? `${BLOG_BASE}?page=${page}` : BLOG_BASE);

export async function generateMetadata({ searchParams }: PageProps<"/blog">): Promise<Metadata> {
  await connection();
  const page = pageParam(one((await searchParams).page));
  return pageMetadata({
    title: page > 1 ? `${TITLE} (page ${page})` : TITLE,
    seo: { seoDescription: DESCRIPTION },
    path: pagedPath(page),
    descriptionFallbacks: [blogCopy.archive.lede],
  });
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  await connection();
  const query = await searchParams;
  const page = pageParam(one(query.page));
  const categories = await listBlogCategories();
  const asked = one(query.category);
  const active = asked && categories.includes(asked) ? asked : null;
  const [result, site, home, settings] = await Promise.all([
    listPublicBlogPosts(page, active ?? undefined),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  if (page > result.pageCount) notFound();
  const media = await getPublicMedia(result.items.map((p) => p.featuredImageId));
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: "Blog", path: BLOG_BASE },
  ];
  return (
    <>
      <JsonLd
        nodes={[
          ...siteNodes(site),
          collectionNode(
            site,
            { path: pagedPath(page), name: TITLE, description: DESCRIPTION },
            result.items.map((p) => ({ name: p.title, path: p.path })),
          ),
          breadcrumbNode(site, crumbs),
        ]}
      />
      <BlogArchiveView
        cards={result.items.map((p) => {
          const m = p.featuredImageId ? media[p.featuredImageId] : undefined;
          return {
            href: p.path,
            title: p.title,
            excerpt: p.excerpt,
            category: p.category,
            dateLabel: formatBlogDate(p.publishedAt),
            image: m ? { url: m.url, alt: m.alt || p.title } : null,
          };
        })}
        total={result.total}
        categories={categories}
        active={active}
        page={page}
        pageCount={result.pageCount}
        whatsapp={{
          number: resolveContact(settings.contact).whatsappNumber,
          message: blogCopy.cta.archiveMessage,
        }}
      />
    </>
  );
}
