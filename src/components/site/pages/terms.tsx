import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function TermsPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Terms and conditions"
      intro="The terms that apply when you use this website."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const termsPage: CodedPage = {
  Page: TermsPage,
  summary: "The terms that apply when you use the Kitchen Engineering website.",
};
