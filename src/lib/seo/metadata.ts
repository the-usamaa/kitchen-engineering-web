import type { Metadata } from "next";

import { resolveDescription, resolveTitle } from "./fallbacks";

/** The SEO field group (docs/03) as stored on every public content type. */
export type SeoFields = {
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageId: number | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
};

export type MetadataImage = {
  url: string;
  width: number | null;
  height: number | null;
  alt: string;
};

export type MetadataInput = {
  title: string;
  seo: Partial<SeoFields>;
  /** Site path, e.g. "/products/ovens". */
  path: string;
  /** Tried in order after seo_description (summary, short description, …). */
  descriptionFallbacks?: (string | null | undefined)[];
  /** og_image_id, else the featured image, else the site default, already resolved. */
  image: MetadataImage | null;
  type?: "website" | "article";
  site: {
    url: string;
    name: string;
    titleTemplate: string;
    defaultDescription: string;
    /** Settings → Search engines AND not a staging build (NEXT_PUBLIC_NOINDEX). */
    indexable: boolean;
  };
};

/** Absolute URL for a site path or an already absolute URL. */
export function absoluteUrl(siteUrl: string, pathOrUrl: string): string {
  return new URL(pathOrUrl, siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).toString();
}

/**
 * Next.js metadata for a public page (docs/03): title from the site template unless
 * overridden, description fallbacks, one absolute canonical, Open Graph and Twitter
 * from the same values, and robots that are never more permissive than the site switch.
 */
export function buildMetadata(input: MetadataInput): Metadata {
  const { seo, site } = input;
  const title = resolveTitle({
    seoTitle: seo.seoTitle,
    title: input.title,
    template: site.titleTemplate,
  });
  const description = resolveDescription(
    seo.seoDescription,
    ...(input.descriptionFallbacks ?? []),
    site.defaultDescription,
  );
  const canonical = absoluteUrl(site.url, seo.canonicalUrl?.trim() || input.path);
  const ogTitle = seo.ogTitle?.trim() || title;
  const ogDescription = seo.ogDescription?.trim() || description;
  const images = input.image
    ? [
        {
          url: absoluteUrl(site.url, input.image.url),
          ...(input.image.width ? { width: input.image.width } : {}),
          ...(input.image.height ? { height: input.image.height } : {}),
          alt: input.image.alt,
        },
      ]
    : undefined;

  return {
    title: { absolute: title },
    description: description || undefined,
    alternates: { canonical },
    robots: {
      index: site.indexable && (seo.robotsIndex ?? true),
      follow: site.indexable && (seo.robotsFollow ?? true),
    },
    openGraph: {
      type: input.type ?? "website",
      url: canonical,
      siteName: site.name,
      title: ogTitle,
      description: ogDescription || undefined,
      locale: "en_PK",
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription || undefined,
      images: images?.map((image) => image.url),
    },
  };
}
