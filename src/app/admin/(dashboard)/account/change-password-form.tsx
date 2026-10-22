"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { applyServerErrors } from "@/components/admin/form-errors";
import { changePasswordAction } from "@/lib/auth/actions";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validation/auth";

/**
 * Reference form pattern for the dashboard: React Hook Form + the same Zod schema the
 * Server Action uses, server field errors mapped back onto inputs, toast on result.
 */
export function ChangePasswordForm() {
  const { toast } = useToast();
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await changePasswordAction(values);
    if (result.ok) {
      form.reset();
      toast("success", "Password updated. Other devices have been signed out.");
      return;
    }
    applyServerErrors(form, result);
    toast("error", result.error);
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        help="At least 12 characters."
        error={errors.newPassword?.message}
        {...form.register("newPassword")}
      />
      <Field
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...form.register("confirmPassword")}
      />
      <div>
        <Button type="submit" pending={isSubmitting}>
          Update password
        </Button>
      </div>
    </form>
  );
}
