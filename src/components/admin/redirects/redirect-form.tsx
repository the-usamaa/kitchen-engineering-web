"use client";

import { useRouter } from "next/navigation";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { createRedirectAction, updateRedirectAction } from "@/lib/admin/redirect-actions";
import { redirectSchema } from "@/lib/validation/redirects";

type Values = { fromPath: string; toPath: string; statusCode: "301" | "302" };

/** New (no `id`) or edit. After an edit the page refreshes, since the stored target can differ. */
export function RedirectForm({ id, values }: { id?: number; values?: Values }) {
  const router = useRouter();
  return (
    <SchemaForm
      schema={redirectSchema}
      defaultValues={values ?? { fromPath: "", toPath: "", statusCode: "301" }}
      onSave={async (next) => {
        if (id === undefined) return createRedirectAction(next);
        const result = await updateRedirectAction(id, next);
        if (result.ok) router.refresh();
        return result;
      }}
      successMessage="Redirect saved."
      layout="inline"
      submitLabel={id === undefined ? "Add redirect" : undefined}
    />
  );
}
