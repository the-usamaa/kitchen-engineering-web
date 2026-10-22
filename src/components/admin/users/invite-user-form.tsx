"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { inviteUserAction, type LinkResult } from "@/lib/admin/user-actions";
import { inviteUserSchema } from "@/lib/validation/users";
import { OneTimeLink } from "./one-time-link";

export function InviteUserForm() {
  const router = useRouter();
  const [created, setCreated] = useState<LinkResult | null>(null);

  if (created?.link) {
    return (
      <div className="flex flex-col gap-4">
        <OneTimeLink link={created.link} expires="72 hours" />
        <Link href={`/admin/users/${created.id}`} className="text-primary text-sm hover:underline">
          Go to the new user
        </Link>
      </div>
    );
  }

  return (
    <SchemaForm
      schema={inviteUserSchema}
      defaultValues={{ name: "", email: "", role: "editor" }}
      onSave={async (values) => {
        const result = await inviteUserAction(values);
        if (!result.ok) return result;
        if (result.data.link) setCreated(result.data);
        else router.push(`/admin/users/${result.data.id}?invited=1`);
        return undefined;
      }}
      layout="inline"
      submitLabel="Send invite"
    />
  );
}
