import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { renderCodedPage } from "@/components/site/pages/render-coded-page";
import { getPageBySlug } from "@/db/queries/public/pages";
import { SERVICES_PATH } from "@/lib/content/paths";
import { contentPageMetadata } from "@/lib/seo/page-seo";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

/** The setup page and the service pages, at /services/<slug>. */
async function serviceBySlug(slug: string) {
  const page = await getPageBySlug(slug);
  return page && page.path === `${SERVICES_PATH}/${slug}` ? page : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const page = await serviceBySlug((await params).slug);
  return page ? contentPageMetadata(page) : {};
}

export default async function ServiceRoutePage({ params }: PageProps<"/services/[slug]">) {
  const page = await serviceBySlug((await params).slug);
  if (!page) notFound();
  return renderCodedPage(page);
}
