import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { findNavItem } from "@/config/admin-nav";
import { hasRole, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Coming soon" };

/**
 * Placeholder for sidebar sections built in Phase 4. Real routes (e.g. admin/products)
 * take precedence over this catch-all as they are added.
 */
export default async function SectionPlaceholder({ params }: PageProps<"/admin/[...section]">) {
  const user = await requireUser();
  const { section } = await params;
  const item = findNavItem(`/admin/${section.join("/")}`);
  if (!item) notFound();

  if (!hasRole(user, item.roles)) {
    return (
      <EmptyState
        title="You don't have access to this section"
        description="Ask an administrator if you need it."
      />
    );
  }

  return (
    <>
      <PageHeader title={item.label} />
      <EmptyState
        title="Not built yet"
        description="This section of the dashboard is part of Phase 4."
      />
    </>
  );
}
