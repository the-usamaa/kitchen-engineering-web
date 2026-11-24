import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { listTestimonials } from "@/db/queries/testimonials";
import { getSettingForEdit } from "@/db/queries/settings";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Testimonials" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function TestimonialsPage({ searchParams }: PageProps<"/admin/testimonials">) {
  await requireUser();
  const params = await searchParams;
  const [items, section] = await Promise.all([
    listTestimonials(),
    getSettingForEdit("testimonials"),
  ]);

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Client quotes in the scrolling strip on the home page."
        actions={
          <Link
            href="/admin/testimonials/new"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium"
          >
            New testimonial
          </Link>
        }
      />
      {one(params.saved) === "1" && <Alert tone="success">Testimonial added.</Alert>}
      {one(params.deleted) === "1" && <Alert tone="success">Testimonial deleted.</Alert>}
      <Alert tone="info">
        {section.enabled
          ? "The testimonials section is showing on the home page."
          : "The testimonials section is switched off, so visitors do not see these yet."}{" "}
        <Link href="/admin/settings/testimonials" className="underline">
          Change in Settings
        </Link>
      </Alert>
      {items.length === 0 ? (
        <EmptyState title="No testimonials yet" description="Add the first client quote." />
      ) : (
        <div className="border-border bg-surface mt-4 overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border text-muted border-b text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Quote
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Order
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr
                  key={t.id}
                  className="border-border hover:bg-surface-muted/50 border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/testimonials/${t.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {t.name}
                    </Link>
                    <span className="text-muted block text-xs">
                      {t.role}
                      {t.videoUrl ? " · Video reel" : ""}
                    </span>
                  </td>
                  <td className="text-muted max-w-md px-4 py-3">
                    <span className="line-clamp-2">{t.quote}</span>
                  </td>
                  <td className="text-muted px-4 py-3">{t.sortOrder}</td>
                  <td className="text-muted px-4 py-3">{t.active ? "Showing" : "Hidden"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
