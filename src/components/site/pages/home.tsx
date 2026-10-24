import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function HomePage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Kitchen Engineering"
      intro="Commercial kitchen equipment and complete kitchen builds, delivered across Pakistan."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const homePage: CodedPage = {
  Page: HomePage,
  summary:
    "Commercial kitchen equipment supplier and builder in Karachi, delivering across Pakistan.",
};
