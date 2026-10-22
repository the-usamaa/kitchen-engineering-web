import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CodedPageEditor } from "@/components/admin/content/coded-page-editor";
import { GenericPageEditor } from "@/components/admin/content/generic-page-editor";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { CODED_PAGE_KEYS, type CodedPageKey } from "@/config/constants";
import { env } from "@/config/env";
import { pageFieldSchemas } from "@/config/page-fields";
import { getPage, listChildren, listOtherTitles, listParentOptions } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { deleteGenericPageAction } from "@/lib/admin/generic-page-actions";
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
  const seoValues = {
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
  };

  if (page.kind === "generic") {
    const [parents, children] = await Promise.all([
      listParentOptions(page.id),
      listChildren(page.id),
    ]);
    return (
      <>
        <PageHeader
          title={page.title}
          description="Generic page: built from sections."
          actions={
            <>
              <StatusBadge status={page.status} />
              <ConfirmDeleteButton
                action={deleteGenericPageAction.bind(null, page.id)}
                title="Delete this page?"
                description={`It disappears from the site and the dashboard.${children.length ? " Its sub-pages move to the top level." : ""} Its URL stays reserved so old links report the page as gone.`}
              />
            </>
          }
        />
        <GenericPageEditor
          id={page.id}
          values={{
            title: page.title,
            slug: page.slug,
            parentId: page.parentId,
            heroHeading: page.heroHeading ?? "",
            heroSubheading: page.heroSubheading ?? "",
            heroImageId: page.heroImageId,
            status: page.status,
            scheduledFor: dateToPktInput(page.scheduledFor),
            sections: page.sections,
            seo: seoValues,
          }}
          parents={parents}
          hasChildren={children.length > 0}
          publishedAt={page.publishedAt?.toISOString() ?? null}
          seo={seo}
        />
      </>
    );
  }

  if (!(CODED_PAGE_KEYS as readonly string[]).includes(page.key ?? "")) notFound();

  const key = page.key as CodedPageKey;
  // Stored fields merged over empty values, so fields added to the config later still render.
  const empty = emptyValueOf(pageFieldSchemas[key]) as Record<string, unknown>;
  const values = {
    title: page.title,
    slug: page.slug,
    status: page.status === "archived" ? "draft" : page.status,
    scheduledFor: dateToPktInput(page.scheduledFor),
    fields: { ...empty, ...page.fields },
    seo: seoValues,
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
        seo={seo}
      />
    </>
  );
}
