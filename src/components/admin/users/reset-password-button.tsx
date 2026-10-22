"use client";

import { useRef, useState, useTransition } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { resetUserPasswordAction } from "@/lib/admin/user-actions";
import { OneTimeLink } from "./one-time-link";

/** "Send password reset" (or "Resend invite") with a confirm dialog. */
export function ResetPasswordButton({
  id,
  name,
  invited,
}: {
  id: number;
  name: string;
  invited: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [link, setLink] = useState<string | null>(null);
  const { toast } = useToast();
  const label = invited ? "Resend invite" : "Send password reset";

  const confirm = () =>
    startTransition(async () => {
      const result = await resetUserPasswordAction(id);
      dialog.current?.close();
      if (!result.ok) {
        toast("error", result.error);
        return;
      }
      if (result.data.link) setLink(result.data.link);
      else toast("success", invited ? "Invite sent." : "Reset link sent.");
    });

  return (
    <div className="flex flex-col gap-3">
      <div>
        <Button type="button" variant="secondary" onClick={() => dialog.current?.showModal()}>
          {label}
        </Button>
      </div>
      {link && <OneTimeLink link={link} expires={invited ? "72 hours" : "30 minutes"} />}
      <dialog
        ref={dialog}
        aria-labelledby="reset-user-title"
        className="bg-surface text-foreground m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg p-6 shadow-xl backdrop:bg-black/40"
      >
        <h2 id="reset-user-title" className="text-lg font-semibold">
          {label} for {name}?
        </h2>
        <p className="text-muted mt-2 text-sm">
          Their current password stops working and they&apos;re signed out on every device. They get
          a new link to set a password.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button type="button" pending={pending} onClick={confirm}>
            {label}
          </Button>
        </div>
      </dialog>
    </div>
  );
}
