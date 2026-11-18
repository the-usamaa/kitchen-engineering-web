import { termsCopy } from "@/content/legal";
import { LegalPage } from "./legal";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live in code; the dashboard edits only URL, status and SEO.
function TermsPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return <LegalPage copy={termsCopy} breadcrumbs={breadcrumbs} jsonLd={jsonLd} />;
}

export const termsPage: CodedPage = {
  Page: TermsPage,
  summary:
    "The terms for using the Kitchen Engineering website and for buying equipment or kitchen services from us.",
};
