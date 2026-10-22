"use client";

import { useRouter } from "next/navigation";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { updateUserAction } from "@/lib/admin/user-actions";
import { userEditSchema } from "@/lib/validation/users";

export function UserEditForm({
  id,
  values,
}: {
  id: number;
  values: { name: string; role: string; active: boolean };
}) {
  const router = useRouter();
  return (
    <SchemaForm
      schema={userEditSchema}
      defaultValues={values}
      onSave={async (next) => {
        const result = await updateUserAction(id, next);
        if (result.ok) router.refresh();
        return result;
      }}
      successMessage="User saved."
      layout="inline"
    />
  );
}
