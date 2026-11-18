import { privacyCopy } from "@/content/legal";
import { LegalPage } from "./legal";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live in code; the dashboard edits only URL, status and SEO.
function PrivacyPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return <LegalPage copy={privacyCopy} breadcrumbs={breadcrumbs} jsonLd={jsonLd} />;
}

export const privacyPage: CodedPage = {
  Page: PrivacyPage,
  summary:
    "How Kitchen Engineering collects, uses and protects your information when you use this website or send an enquiry.",
};
