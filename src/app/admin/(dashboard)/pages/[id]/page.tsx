import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CodedPageEditor } from "@/components/admin/content/coded-page-editor";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { CODED_PAGE_KEYS, type CodedPageKey } from "@/config/constants";
import { env } from "@/config/env";
import { getPage, listOtherTitles } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { hasRole, requireUser } from "@/lib/auth/session";
import { seoFormValues } from "@/lib/admin/seo-context";
import { normalizeTitle, resolveTitle } from "@/lib/seo/fallbacks";
import { dateToPktInput } from "@/lib/utils/datetime";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPagePage({ params }: PageProps<"/admin/pages/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const page = Number.isInteger(id) ? await getPage(id) : undefined;
  if (!page) notFound();

  const [general, seoDefaults, others] = await Promise.all([
    getSettingForEdit("general"),
    getSettingForEdit("seoDefaults"),
    listOtherTitles({ entity: "page", id }),
  ]);
  const seo = {
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    titleTemplate: general.titleTemplate,
    fallbackDescription: seoDefaults.defaultDescription,
    takenTitles: others.map((o) =>
      normalizeTitle(
        resolveTitle({ seoTitle: o.seoTitle, title: o.title, template: general.titleTemplate }),
      ),
    ),
  };
  const seoValues = seoFormValues(page);

  if (!(CODED_PAGE_KEYS as readonly string[]).includes(page.key)) notFound();

  const key = page.key as CodedPageKey;
  const values = {
    title: page.title,
    slug: page.slug,
    status: page.status === "archived" ? "draft" : page.status,
    scheduledFor: dateToPktInput(page.scheduledFor),
    featuredImageId: page.featuredImageId,
    seo: seoValues,
  };

  return (
    <>
      <PageHeader
        title={page.title}
        description="Coded page: URL, publishing and SEO."
        actions={<StatusBadge status={page.status} />}
      />
      <CodedPageEditor
        id={page.id}
        pageKey={key}
        values={values}
        slugLocked={key === "home" || !hasRole(user, ["admin"])}
        slugLockReason={
          key === "home" ? "The home page is always /." : "Only an admin can change this URL."
        }
        publishedAt={page.publishedAt?.toISOString() ?? null}
        seo={seo}
      />
    </>
  );
}
