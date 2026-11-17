# Case study templates: section-to-field map

Status: built 2026-11-17 (migration 0006_case_study_story). Prototype: `_reference/prototypes/ke-case-studies-prototype.html`, `ke-case-study-prototype.html`.

| Page part                     | Source                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------- |
| Archive hero count, chips     | live case studies; chips from distinct `industry` (`?industry=`)                |
| Card                          | `featuredImageId`, `title`, `industry`, first part of `location`                |
| Cover, H1 (last word crimson) | `featuredImageId`, `title`                                                      |
| Meta strip                    | `industry`, `location`, `projectDate` (month and year), `duration`              |
| Intro line                    | `summary`                                                                       |
| Three figures                 | first 3 `metrics` (`value`, `label`); plain numbers count up                    |
| Story photos                  | `chapters`: first = challenge, last = result, middle ones side by side when two |
| Quote                         | `testimonialQuote`, `testimonialAuthor`, `testimonialRole` (hidden when empty)  |
| Before / after slider         | `beforeImageId`, `afterImageId` (both needed)                                   |
| Gallery and lightbox          | `galleryIds`                                                                    |
| Folded "About this project"   | `challenge`, `solution`, `results` rich text                                    |
| Related                       | `relatedCaseStudyIds`                                                           |
| CTA                           | WhatsApp, message names the project (coded in `src/content/case-studies.ts`)    |
| Meta, JSON-LD                 | SEO group, `Article` + `BreadcrumbList` (unchanged)                             |
