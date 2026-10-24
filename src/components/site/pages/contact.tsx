import { StubPage } from "@/components/site/stub-page";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function ContactPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Contact us"
      intro="Send an enquiry, call or message us on WhatsApp."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    />
  );
}

export const contactPage: CodedPage = {
  Page: ContactPage,
  summary: "Contact Kitchen Engineering for commercial kitchen equipment and kitchen builds.",
};
