import type { Metadata } from "next";

import { TestimonialForm } from "@/components/admin/content/testimonial-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New testimonial" };

export default async function NewTestimonialPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="New testimonial" description="A quote from a client." />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <TestimonialForm />
      </div>
    </>
  );
}
