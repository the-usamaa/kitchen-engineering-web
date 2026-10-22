import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings/settings-form";
import { SettingsTabs } from "@/components/admin/settings/settings-tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { getSettingForEdit } from "@/db/queries/settings";
import { hasRole, requireUser } from "@/lib/auth/session";
import { isSettingsKey, SETTINGS_SECTIONS } from "@/lib/validation/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsSectionPage({
  params,
}: PageProps<"/admin/settings/[section]">) {
  const user = await requireUser();
  if (!hasRole(user, ["admin"])) {
    return (
      <EmptyState
        title="You don't have access to settings"
        description="Ask an administrator if something needs changing."
      />
    );
  }

  const { section } = await params;
  if (!isSettingsKey(section)) notFound();
  const values = await getSettingForEdit(section);
  const info = SETTINGS_SECTIONS[section];

  return (
    <>
      <PageHeader title="Settings" description="Site-wide details the public site reads." />
      <div className="flex flex-col gap-6 lg:flex-row">
        <SettingsTabs active={section} />
        <section className="border-border bg-surface min-w-0 flex-1 rounded-lg border p-5 sm:p-6">
          <h2 className="text-lg font-semibold">{info.label}</h2>
          <p className="text-muted mb-6 text-sm">{info.description}</p>
          {/* key: remount the form (and its dirty state) when switching sections */}
          <SettingsForm key={section} section={section} values={values} />
        </section>
      </div>
    </>
  );
}
