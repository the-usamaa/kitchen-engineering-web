import { StubPage } from "@/components/site/stub-page";
import { FAQS } from "@/content/faqs";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
// Bare stub until its Phase 6 design.
function FaqsPage({ breadcrumbs, jsonLd }: CodedPageProps) {
  return (
    <StubPage
      heading="Frequently asked questions"
      intro="Answers about our equipment, kitchen builds, pricing and delivery."
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <dl className="flex flex-col gap-4">
        {FAQS.map((faq) => (
          <div key={faq.question}>
            <dt className="font-medium">{faq.question}</dt>
            <dd className="text-foreground/70">{faq.answer}</dd>
          </div>
        ))}
      </dl>
    </StubPage>
  );
}

export const faqsPage: CodedPage = {
  Page: FaqsPage,
  summary: "Answers about Kitchen Engineering's equipment, kitchen builds, pricing and delivery.",
  faqs: FAQS,
};
