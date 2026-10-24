import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function AboutPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="About us"
      intro="Who we are and how we build commercial kitchens."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const aboutPage: CodedPage = {
  Page: AboutPage,
  summary:
    "About Kitchen Engineering, a commercial kitchen equipment supplier and builder in Karachi.",
};
