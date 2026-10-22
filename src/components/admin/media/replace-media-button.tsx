"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { IMAGE_MIMES } from "@/lib/media/rules";
import { replaceMediaFile } from "./media-client";

/** Swaps the file while keeping the id, so every page using it updates. */
export function ReplaceMediaButton({ id, isImage }: { id: number; isImage: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const onChange = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const result = await replaceMediaFile(id, file);
    setBusy(false);
    if (input.current) input.current.value = "";
    if (!result.ok) return toast("error", result.error);
    toast("success", "File replaced everywhere it is used.");
    router.refresh();
  };

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={isImage ? IMAGE_MIMES.join(",") : "application/pdf"}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => onChange(e.target.files?.[0])}
      />
      <Button
        type="button"
        variant="secondary"
        pending={busy}
        onClick={() => input.current?.click()}
      >
        Replace file
      </Button>
    </>
  );
}
