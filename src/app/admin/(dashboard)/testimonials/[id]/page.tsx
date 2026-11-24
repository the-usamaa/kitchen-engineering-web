import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { TestimonialForm } from "@/components/admin/content/testimonial-form";
import { PageHeader } from "@/components/admin/page-header";
import { getTestimonial } from "@/db/queries/testimonials";
import { deleteTestimonialAction } from "@/lib/admin/testimonial-actions";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({
  params,
}: PageProps<"/admin/testimonials/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await getTestimonial(id) : undefined;
  if (!row) notFound();

  return (
    <>
      <PageHeader
        title={row.name}
        description={row.role || undefined}
        actions={
          <ConfirmDeleteButton
            action={deleteTestimonialAction.bind(null, row.id)}
            title="Delete this testimonial?"
            description="It is removed from the website. To keep it but hide it, untick “Show on the website” instead."
          />
        }
      />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <TestimonialForm
          key={row.updatedAt.getTime()}
          id={row.id}
          values={{
            quote: row.quote,
            name: row.name,
            role: row.role,
            videoUrl: row.videoUrl ?? "",
            imageId: row.imageId,
            active: row.active,
            sortOrder: row.sortOrder,
          }}
        />
      </div>
    </>
  );
}
