"use client";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { updateEnquiryAction } from "@/lib/admin/enquiry-actions";
import { enquiryAdminSchema } from "@/lib/validation/enquiries";

export function EnquiryAdminForm({
  id,
  values,
}: {
  id: number;
  values: { status: string; notes: string };
}) {
  return (
    <SchemaForm
      schema={enquiryAdminSchema}
      defaultValues={values}
      onSave={(next) => updateEnquiryAction(id, next)}
      successMessage="Enquiry updated."
      layout="inline"
    />
  );
}
