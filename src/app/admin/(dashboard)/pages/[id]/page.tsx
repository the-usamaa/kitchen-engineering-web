import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CodedPageEditor } from "@/components/admin/content/coded-page-editor";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { CODED_PAGE_KEYS, type CodedPageKey } from "@/config/constants";
import { env } from "@/config/env";
import { pageFieldSchemas } from "@/config/page-fields";
import { getPage, listOtherTitles } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { hasRole, requireUser } from "@/lib/auth/session";
import { emptyValueOf } from "@/lib/forms/introspect";
import { normalizeTitle, resolveTitle } from "@/lib/seo/fallbacks";
import { dateToPktInput } from "@/lib/utils/datetime";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPagePage({ params }: PageProps<"/admin/pages/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const page = Number.isInteger(id) ? await getPage(id) : undefined;
  if (!page) notFound();

  if (page.kind !== "coded" || !(CODED_PAGE_KEYS as readonly string[]).includes(page.key ?? "")) {
    return (
      <>
        <PageHeader title={page.title} />
        <EmptyState
          title="Generic page editor coming next"
          description="Block-based pages are the next Phase 4 slice."
        />
      </>
    );
  }

  const key = page.key as CodedPageKey;
  const [general, seoDefaults, others] = await Promise.all([
    getSettingForEdit("general"),
    getSettingForEdit("seoDefaults"),
    listOtherTitles({ entity: "page", id }),
  ]);
  const takenTitles = others.map((o) =>
    normalizeTitle(
      resolveTitle({ seoTitle: o.seoTitle, title: o.title, template: general.titleTemplate }),
    ),
  );

  // Stored fields merged over empty values, so fields added to the config later still render.
  const empty = emptyValueOf(pageFieldSchemas[key]) as Record<string, unknown>;
  const values = {
    title: page.title,
    slug: page.slug,
    status: page.status === "archived" ? "draft" : page.status,
    scheduledFor: dateToPktInput(page.scheduledFor),
    fields: { ...empty, ...page.fields },
    seo: {
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      focusKeyword: page.focusKeyword,
      ogTitle: page.ogTitle,
      ogDescription: page.ogDescription,
      ogImageId: page.ogImageId,
      canonicalUrl: page.canonicalUrl,
      robotsIndex: page.robotsIndex,
      robotsFollow: page.robotsFollow,
      schemaOverride: page.schemaOverride,
    },
  };

  return (
    <>
      <PageHeader
        title={page.title}
        description="Coded page: layout is fixed, the fields below are editable."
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
        seo={{
          siteUrl: env.NEXT_PUBLIC_SITE_URL,
          titleTemplate: general.titleTemplate,
          fallbackDescription: seoDefaults.defaultDescription,
          takenTitles,
        }}
      />
    </>
  );
}
