"use client";

import { useRef, useState, useTransition } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";

/**
 * Delete button with a confirm dialog. `action` is a bound Server Action that redirects
 * on success, so only failures come back here.
 */
export function ConfirmDeleteButton({
  action,
  title,
  description,
  confirmLabel = "Delete",
  triggerLabel = "Delete",
}: {
  action: () => Promise<{ ok: boolean; error?: string } | void>;
  title: string;
  description: string;
  confirmLabel?: string;
  triggerLabel?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const confirm = () =>
    startTransition(async () => {
      const result = await action();
      if (result && !result.ok) {
        setError(result.error ?? "Could not delete.");
        toast("error", result.error ?? "Could not delete.");
      }
    });

  return (
    <>
      <Button type="button" variant="danger" onClick={() => dialog.current?.showModal()}>
        {triggerLabel}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="confirm-delete-title"
        className="bg-surface text-foreground m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg p-6 shadow-xl backdrop:bg-black/40"
      >
        <h2 id="confirm-delete-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p className="text-muted mt-2 text-sm">{description}</p>
        {error && <p className="text-danger mt-2 text-sm">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button type="button" variant="danger" pending={pending} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
