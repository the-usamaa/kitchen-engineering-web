import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { ChangePasswordForm } from "./change-password-form";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <>
      <PageHeader title="Account" description={`${user.email} · ${user.role}`} />
      <Card className="max-w-lg">
        <h2 className="mb-1 font-semibold">Change password</h2>
        <p className="text-muted mb-4 text-sm">
          Changing your password signs you out on every other device.
        </p>
        <ChangePasswordForm />
      </Card>
    </>
  );
}
