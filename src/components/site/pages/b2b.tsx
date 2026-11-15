import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function B2bPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Commercial kitchen setup"
      intro="Design, equipment supply and installation for restaurants, cafés, hotels and bakeries, from empty room to opening day."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const b2bPage: CodedPage = {
  Page: B2bPage,
  summary:
    "Commercial kitchen equipment and complete kitchen builds for businesses across Pakistan.",
};
