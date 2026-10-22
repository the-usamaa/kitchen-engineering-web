import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentSession } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Sign in</h1>
      <Suspense fallback={<Skeleton className="h-56" />}>
        <RedirectIfSignedIn />
      </Suspense>
    </>
  );
}

async function RedirectIfSignedIn() {
  if (await getCurrentSession()) redirect("/admin");
  return <LoginForm />;
}
