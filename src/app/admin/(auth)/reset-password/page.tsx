import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { isResetTokenUsable } from "@/db/queries/auth";
import { hashToken } from "@/lib/auth/crypto";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Set a new password" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/admin/reset-password">) {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Set a new password</h1>
      <Suspense fallback={<Skeleton className="h-48" />}>
        <ResetGate searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ResetGate({
  searchParams,
}: {
  searchParams: PageProps<"/admin/reset-password">["searchParams"];
}) {
  const { token } = await searchParams;
  // Token expiry compares against the current time, so this must run per request.
  await connection();
  const usable = typeof token === "string" && (await isResetTokenUsable(hashToken(token)));

  if (!usable) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="error">This reset link is invalid or has expired.</Alert>
        <Link href="/admin/forgot-password" className="text-primary text-sm hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
