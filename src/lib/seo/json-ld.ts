import type { Availability, PriceDisplay } from "@/config/constants";
import { absoluteUrl } from "./metadata";

/**
 * schema.org structured data (docs/03), server-rendered as one JSON-LD graph per page.
 * Builders are pure: callers pass resolved values (absolute image URLs, plain text).
 */

type Node = Record<string, unknown>;

export type SiteInfo = {
  url: string;
  name: string;
  description?: string;
  logoUrl?: string | null;
  email?: string;
  phone?: string;
  address?: { lines: string[]; city: string; country: string };
  sameAs?: string[];
};

const id = (site: SiteInfo, fragment: string) => `${absoluteUrl(site.url, "/")}#${fragment}`;

/**
 * LocalBusiness when there is a street address (Karachi showroom), else Organization.
 * Placeholder contact details still produce valid markup.
 */
export function organizationNode(site: SiteInfo): Node {
  const lines = site.address?.lines.filter(Boolean) ?? [];
  return compact({
    "@type": lines.length ? "LocalBusiness" : "Organization",
    "@id": id(site, "organization"),
    name: site.name,
    url: absoluteUrl(site.url, "/"),
    description: site.description,
    logo: site.logoUrl ? absoluteUrl(site.url, site.logoUrl) : undefined,
    image: site.logoUrl ? absoluteUrl(site.url, site.logoUrl) : undefined,
    email: site.email,
    telephone: site.phone,
    address: lines.length
      ? {
          "@type": "PostalAddress",
          streetAddress: lines.join(", "),
          addressLocality: site.address?.city,
          addressCountry: site.address?.country,
        }
      : undefined,
    sameAs: site.sameAs?.length ? site.sameAs : undefined,
  });
}

export function websiteNode(site: SiteInfo): Node {
  return {
    "@type": "WebSite",
    "@id": id(site, "website"),
    name: site.name,
    url: absoluteUrl(site.url, "/"),
    publisher: { "@id": id(site, "organization") },
    inLanguage: "en-PK",
  };
}

export function webPageNode(
  site: SiteInfo,
  page: { path: string; name: string; description?: string; type?: string },
): Node {
  return compact({
    "@type": page.type ?? "WebPage",
    "@id": `${absoluteUrl(site.url, page.path)}#webpage`,
    url: absoluteUrl(site.url, page.path),
    name: page.name,
    description: page.description || undefined,
    isPartOf: { "@id": id(site, "website") },
    inLanguage: "en-PK",
  });
}

export function breadcrumbNode(site: SiteInfo, items: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(site.url, item.path),
    })),
  };
}

/** FAQ blocks and the FAQs page. Answers are stored as sanitized HTML; Google wants text. */
export function faqNode(items: { question: string; answer: string }[]): Node | null {
  const entries = items
    .map((item) => ({ question: item.question.trim(), answer: htmlToText(item.answer) }))
    .filter((item) => item.question && item.answer);
  if (entries.length === 0) return null;
  return {
    "@type": "FAQPage",
    mainEntity: entries.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleNode(
  site: SiteInfo,
  article: {
    path: string;
    headline: string;
    description?: string | null;
    imageUrls: string[];
    datePublished: Date | null;
    dateModified: Date;
  },
): Node {
  return compact({
    "@type": "Article",
    "@id": `${absoluteUrl(site.url, article.path)}#article`,
    mainEntityOfPage: { "@id": `${absoluteUrl(site.url, article.path)}#webpage` },
    headline: article.headline.slice(0, 110),
    description: article.description || undefined,
    image: article.imageUrls.length
      ? article.imageUrls.map((url) => absoluteUrl(site.url, url))
      : undefined,
    datePublished: article.datePublished?.toISOString(),
    dateModified: article.dateModified.toISOString(),
    author: { "@id": id(site, "organization") },
    publisher: { "@id": id(site, "organization") },
  });
}

const AVAILABILITY: Record<Availability, string> = {
  in_stock: "https://schema.org/InStock",
  on_order: "https://schema.org/PreOrder",
  discontinued: "https://schema.org/Discontinued",
};

/** Product, with an Offer only when a real price is shown (docs/03). */
export function productNode(
  site: SiteInfo,
  product: {
    path: string;
    name: string;
    description?: string | null;
    sku?: string | null;
    brand?: string | null;
    model?: string | null;
    imageUrls: string[];
    category?: string;
    priceDisplay: PriceDisplay;
    priceMin: number | null;
    priceMax: number | null;
    currency: string;
    availability: Availability;
    /** Specification rows, emitted as additionalProperty. */
    properties?: { name: string; value: string }[];
  },
): Node {
  const url = absoluteUrl(site.url, product.path);
  const showsPrice = product.priceDisplay === "range" && product.priceMin !== null;
  const low = product.priceMin ?? 0;
  const high = product.priceMax ?? low;
  const offers = showsPrice
    ? low === high
      ? {
          "@type": "Offer",
          url,
          price: low,
          priceCurrency: product.currency,
          availability: AVAILABILITY[product.availability],
          seller: { "@id": id(site, "organization") },
        }
      : {
          "@type": "AggregateOffer",
          url,
          lowPrice: low,
          highPrice: high,
          priceCurrency: product.currency,
          availability: AVAILABILITY[product.availability],
          seller: { "@id": id(site, "organization") },
        }
    : undefined;
  return compact({
    "@type": "Product",
    "@id": `${url}#product`,
    url,
    name: product.name,
    description: product.description ? htmlToText(product.description).slice(0, 5000) : undefined,
    sku: product.sku || undefined,
    mpn: product.model || undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    image: product.imageUrls.length
      ? product.imageUrls.map((u) => absoluteUrl(site.url, u))
      : undefined,
    category: product.category,
    additionalProperty: product.properties?.length
      ? product.properties.map((p) => ({ "@type": "PropertyValue", name: p.name, value: p.value }))
      : undefined,
    offers,
  });
}

/** Category pages: CollectionPage with the listed items as an ItemList. */
export function collectionNode(
  site: SiteInfo,
  page: { path: string; name: string; description?: string | null },
  items: { name: string; path: string }[],
): Node {
  return compact({
    ...webPageNode(site, {
      ...page,
      description: page.description ?? undefined,
      type: "CollectionPage",
    }),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(site.url, item.path),
      })),
    },
  });
}

/**
 * The editor's schema_override is merged over the page's main entity: its keys replace
 * the generated ones. "@id" stays so references between nodes keep working.
 */
export function applyOverride(node: Node, override: Record<string, unknown> | null | undefined) {
  if (!override) return node;
  const merged: Node = { ...node, ...override, "@id": node["@id"] };
  delete merged["@context"];
  return compact(merged);
}

export function jsonLdGraph(nodes: (Node | null | undefined)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter((n): n is Node => !!n) };
}

/** JSON for a <script type="application/ld+json">: "<" is escaped so text can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function htmlToText(html: string): string {
  return html
    .replace(/<\/(p|li|h[1-6]|blockquote)>/gi, "$& ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function compact(node: Node): Node {
  return Object.fromEntries(Object.entries(node).filter(([, value]) => value !== undefined));
}
