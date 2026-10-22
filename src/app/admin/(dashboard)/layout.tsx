import { Suspense } from "react";

import { Breadcrumbs } from "@/components/admin/breadcrumbs";
import { Sidebar } from "@/components/admin/sidebar";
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
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <aside className="border-border bg-surface md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-r">
        <details className="group md:hidden">
          <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium">
            Menu
            <span aria-hidden className="text-muted group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="border-border border-t">
            <Sidebar user={user} badges={badges} />
          </div>
        </details>
        <div className="hidden h-full md:block">
          <Sidebar user={user} badges={badges} />
        </div>
      </aside>
      <main id="main" className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-8">
        <Breadcrumbs />
        {children}
      </main>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex flex-1">
      <Skeleton className="hidden h-screen w-64 rounded-none md:block" />
      <div className="flex flex-1 flex-col gap-4 p-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
