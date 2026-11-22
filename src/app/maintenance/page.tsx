import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { MaintenanceView } from "@/components/site/maintenance/maintenance-view";
import { getMaintenanceState } from "@/db/queries/public/maintenance";
import { getPublicSettings } from "@/db/queries/public/settings";
import { getCurrentSession } from "@/lib/auth/session";
import { resolveContact } from "@/lib/site/contact";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

// Reached by the proxy while maintenance mode is on (HTTP 503). Never indexed.
export const metadata: Metadata = {
  title: "Back shortly | Kitchen Engineering",
  robots: { index: false, follow: false },
};

export default async function MaintenancePage() {
  await connection();
  const [state, session] = await Promise.all([getMaintenanceState(), getCurrentSession()]);
  // Not in maintenance and not an admin previewing: nothing to show here.
  if (!state.enabled && !session) redirect("/");
  const settings = await getPublicSettings();
  return <MaintenanceView state={state} contact={resolveContact(settings.contact)} />;
}
