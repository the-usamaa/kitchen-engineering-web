import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { TrackingTags } from "@/components/site/chrome/tracking-tags";
import { MaintenanceView } from "@/components/site/maintenance/maintenance-view";
import { getMaintenanceState } from "@/db/queries/public/maintenance";
import { getPublicSettings } from "@/db/queries/public/settings";
import { getCurrentSession } from "@/lib/auth/session";
import { verificationMetadata } from "@/lib/seo/verification";
import { resolveContact } from "@/lib/site/contact";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

// Reached by the proxy while maintenance mode is on (HTTP 503). Never indexed.
export async function generateMetadata(): Promise<Metadata> {
  const { analytics } = await getPublicSettings();
  return {
    title: "Back shortly | Kitchen Engineering",
    robots: { index: false, follow: false },
    ...verificationMetadata(analytics),
  };
}

export default async function MaintenancePage() {
  await connection();
  const [state, session] = await Promise.all([getMaintenanceState(), getCurrentSession()]);
  // Not in maintenance and not an admin previewing: nothing to show here.
  if (!state.enabled && !session) redirect("/");
  const settings = await getPublicSettings();
  return (
    <>
      <TrackingTags settings={settings} />
      <MaintenanceView state={state} contact={resolveContact(settings.contact)} />
    </>
  );
}
