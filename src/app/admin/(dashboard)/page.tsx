import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/ui/card";
import { getDashboardCounts } from "@/db/queries/dashboard";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const counts = await getDashboardCounts();

  const stats = [
    { label: "New enquiries", value: counts.newEnquiries, href: "/admin/enquiries" },
    { label: "Enquiries (30 days)", value: counts.enquiriesLast30Days, href: "/admin/enquiries" },
    {
      label: "WhatsApp clicks (30 days)",
      value: counts.whatsappClicksLast30Days,
      href: "/admin/lead-events",
    },
    { label: "Published products", value: counts.publishedProducts, href: "/admin/products" },
    {
      label: "Published case studies",
      value: counts.publishedCaseStudies,
      href: "/admin/case-studies",
    },
    { label: "Published pages", value: counts.publishedPages, href: "/admin/pages" },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name}`}
        description="Overview of site content and leads."
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className="block">
              <Card className="hover:border-primary transition-colors">
                <p className="text-muted text-sm">{stat.label}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{stat.value}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
