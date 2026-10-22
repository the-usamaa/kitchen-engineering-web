import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudyEditor } from "@/components/admin/content/case-study-editor";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { env } from "@/config/env";
import { getCaseStudy } from "@/db/queries/case-studies";
import { listOtherTitles } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { deleteCaseStudyAction } from "@/lib/admin/case-study-actions";
import { requireUser } from "@/lib/auth/session";
import { normalizeTitle, resolveTitle } from "@/lib/seo/fallbacks";
import { dateToPktInput } from "@/lib/utils/datetime";

export const metadata: Metadata = { title: "Edit case study" };

/** Date → "YYYY-MM-DD" in Pakistan time, for <input type="date">. */
const toDateInput = (date: Date | null) => dateToPktInput(date)?.slice(0, 10) ?? "";

export default async function EditCaseStudyPage({ params }: PageProps<"/admin/case-studies/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const study = Number.isInteger(id) ? await getCaseStudy(id) : undefined;
  if (!study) notFound();

  const [general, seoDefaults, others] = await Promise.all([
    getSettingForEdit("general"),
    getSettingForEdit("seoDefaults"),
    listOtherTitles({ entity: "caseStudy", id }),
  ]);

  const values = {
    title: study.title,
    slug: study.slug,
    status: study.status,
    scheduledFor: dateToPktInput(study.scheduledFor),
    content: {
      summary: study.summary ?? "",
      clientName: study.clientName ?? "",
      clientLogoId: study.clientLogoId,
      industry: study.industry ?? "",
      location: study.location ?? "",
      projectDate: toDateInput(study.projectDate),
      duration: study.duration ?? "",
      featuredImageId: study.featuredImageId,
      challenge: study.challenge ?? "",
      solution: study.solution ?? "",
      results: study.results ?? "",
      metrics: study.metrics,
      servicesProvided: study.servicesProvided,
      galleryIds: study.galleryIds,
      testimonialQuote: study.testimonialQuote ?? "",
      testimonialAuthor: study.testimonialAuthor ?? "",
      testimonialRole: study.testimonialRole ?? "",
      relatedCaseStudyIds: study.relatedCaseStudyIds,
      featured: study.featured,
      sortOrder: study.sortOrder,
    },
    seo: {
      seoTitle: study.seoTitle,
      seoDescription: study.seoDescription,
      focusKeyword: study.focusKeyword,
      ogTitle: study.ogTitle,
      ogDescription: study.ogDescription,
      ogImageId: study.ogImageId,
      canonicalUrl: study.canonicalUrl,
      robotsIndex: study.robotsIndex,
      robotsFollow: study.robotsFollow,
      schemaOverride: study.schemaOverride,
    },
  };

  return (
    <>
      <PageHeader
        title={study.title}
        description="Case study"
        actions={
          <>
            <StatusBadge status={study.status} />
            <ConfirmDeleteButton
              action={deleteCaseStudyAction.bind(null, study.id)}
              title="Delete this case study?"
              description="It disappears from the site and the dashboard. Its URL stays reserved so old links report it as gone."
            />
          </>
        }
      />
      <CaseStudyEditor
        id={study.id}
        values={values}
        publishedAt={study.publishedAt?.toISOString() ?? null}
        seo={{
          siteUrl: env.NEXT_PUBLIC_SITE_URL,
          titleTemplate: general.titleTemplate,
          fallbackDescription: seoDefaults.defaultDescription,
          takenTitles: others.map((o) =>
            normalizeTitle(
              resolveTitle({
                seoTitle: o.seoTitle,
                title: o.title,
                template: general.titleTemplate,
              }),
            ),
          ),
        }}
      />
    </>
  );
}
