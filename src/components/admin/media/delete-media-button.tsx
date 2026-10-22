"use client";

import { useRef, useState, useTransition } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { deleteMediaAction } from "@/lib/admin/media-actions";

export function DeleteMediaButton({ id, inUse }: { id: number; inUse: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  if (inUse) {
    return (
      <Button
        type="button"
        variant="danger"
        disabled
        title="Remove it from the places listed under “Used in” first"
      >
        Delete
      </Button>
    );
  }

  const confirmDelete = () =>
    startTransition(async () => {
      // On success the action redirects, so only failures return here.
      const result = await deleteMediaAction(id);
      if (!result.ok) {
        setError(result.error);
        toast("error", result.error);
      }
    });

  return (
    <>
      <Button type="button" variant="danger" onClick={() => dialog.current?.showModal()}>
        Delete
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-media-title"
        className="bg-surface text-foreground m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg p-6 shadow-xl backdrop:bg-black/40"
      >
        <h2 id="delete-media-title" className="text-lg font-semibold">
          Delete this file?
        </h2>
        <p className="text-muted mt-2 text-sm">
          This permanently removes the file. It can’t be undone.
        </p>
        {error && <p className="text-danger mt-2 text-sm">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button type="button" variant="danger" pending={pending} onClick={confirmDelete}>
            Delete file
          </Button>
        </div>
      </dialog>
    </>
  );
}
