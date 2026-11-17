import { Suspense } from "react";

import { Breadcrumbs } from "@/components/admin/breadcrumbs";
import { Icon } from "@/components/admin/icons";
import { MobileNav } from "@/components/admin/mobile-nav";
import { BrandMark, Sidebar } from "@/components/admin/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { countNewEnquiries } from "@/db/queries/leads";
import { requireUser } from "@/lib/auth/session";

/**
 * The session is read inside a Suspense boundary (required with Cache Components).
 * This check is for UX; each page and action still authorizes itself.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const badges = { "/admin/enquiries": await countNewEnquiries() };

  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      <MobileNav brand={<BrandMark className="h-7 w-8" />}>
        <Sidebar user={user} badges={badges} />
      </MobileNav>
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        <Sidebar user={user} badges={badges} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-border bg-surface/80 sticky top-14 z-20 flex min-h-12 items-center justify-between gap-4 border-b px-4 backdrop-blur-sm sm:px-6 lg:top-0 lg:min-h-14 lg:px-8">
          <Breadcrumbs />
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="tech-label text-muted hover:text-foreground hidden shrink-0 items-center gap-1.5 transition-colors sm:inline-flex"
          >
            View site
            <Icon name="external" className="size-4" />
          </a>
        </div>
        <main
          id="main"
          className="admin-main mx-auto flex w-full max-w-[90rem] min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <div className="bg-sidebar h-14 lg:hidden" />
      <div className="bg-sidebar hidden h-screen w-64 lg:block" />
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
