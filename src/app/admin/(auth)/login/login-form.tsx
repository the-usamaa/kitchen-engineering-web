"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { loginAction } from "@/lib/auth/actions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const [state, action, pending] = useActionState(loginAction, null);
  // Controlled so a failed attempt keeps the email (React resets uncontrolled form fields).
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {searchParams.get("reset") === "1" && (
        <Alert tone="success">Password updated. Sign in with your new password.</Alert>
      )}
      {state && !state.ok && <Alert tone="error">{state.error}</Alert>}
      <input type="hidden" name="next" value={searchParams.get("next") ?? ""} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" pending={pending}>
        Sign in
      </Button>
      <Link
        href="/admin/forgot-password"
        className="text-primary text-center text-sm hover:underline"
      >
        Forgot password?
      </Link>
    </form>
  );
}
