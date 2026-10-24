import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function B2bPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Commercial kitchens for business"
      intro="Equipment supply and complete kitchen builds for restaurants, hotels and other businesses."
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
