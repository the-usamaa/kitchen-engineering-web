import type { CodedPageKey } from "@/config/constants";
import type { ComponentType } from "react";

import type { PublicPage } from "@/db/queries/public/pages";

export type Crumb = { name: string; path: string };

export type CodedPageProps = {
  page: PublicPage;
  breadcrumbs: Crumb[];
  jsonLd: (Record<string, unknown> | null | undefined)[];
};

/**
 * A static page: its component (layout and copy live in code) plus the bits SEO needs
 * when the dashboard leaves them empty.
 */
export type CodedPage = {
  Page: ComponentType<CodedPageProps>;
  /** Meta description fallback when the page's SEO description is empty. */
  summary: string;
  /** Service pages sit under /services: breadcrumbs run Home / Services / page. */
  parentKey?: CodedPageKey;
  /** Questions emitted as FAQPage structured data. */
  faqs?: { question: string; answer: string }[];
};
