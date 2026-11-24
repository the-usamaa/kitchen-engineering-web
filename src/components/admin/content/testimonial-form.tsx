"use client";

import { useRouter } from "next/navigation";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { createTestimonialAction, updateTestimonialAction } from "@/lib/admin/testimonial-actions";
import { testimonialSchema, type TestimonialInput } from "@/lib/validation/testimonials";

/** New (no `id`) or edit. */
export function TestimonialForm({ id, values }: { id?: number; values?: TestimonialInput }) {
  const router = useRouter();
  return (
    <SchemaForm
      schema={testimonialSchema}
      defaultValues={
        values ?? {
          quote: "",
          name: "",
          role: "",
          videoUrl: "",
          imageId: null,
          active: true,
          sortOrder: 0,
        }
      }
      onSave={async (next) => {
        if (id === undefined) return createTestimonialAction(next);
        const result = await updateTestimonialAction(id, next);
        if (result.ok) router.refresh();
        return result;
      }}
      successMessage="Testimonial saved."
      layout="inline"
      submitLabel={id === undefined ? "Add testimonial" : undefined}
    />
  );
}
