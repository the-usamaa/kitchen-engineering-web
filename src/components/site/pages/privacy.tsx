import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function PrivacyPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Privacy policy"
      intro="How we collect and use your information."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const privacyPage: CodedPage = {
  Page: PrivacyPage,
  summary: "How Kitchen Engineering collects and uses your information.",
};
