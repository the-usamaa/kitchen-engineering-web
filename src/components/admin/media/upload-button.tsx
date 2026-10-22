"use client";

import { useRef, useState } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Button } from "@/components/ui/button";
import { ACCEPT_ATTRIBUTE } from "@/lib/media/rules";
import { uploadMediaFile, type MediaItem } from "./media-client";

/** File input styled as a button; uploads each chosen file in turn. */
export function UploadButton({
  onUploaded,
  label = "Upload",
  accept = ACCEPT_ATTRIBUTE,
  multiple = true,
  variant = "primary",
}: {
  onUploaded: (item: MediaItem) => void;
  label?: string;
  accept?: string;
  multiple?: boolean;
  variant?: "primary" | "secondary";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const onChange = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      const result = await uploadMediaFile(file);
      if (result.ok) onUploaded(result.item);
      else toast("error", `${file.name}: ${result.error}`);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => onChange(e.target.files)}
      />
      <Button type="button" variant={variant} pending={busy} onClick={() => input.current?.click()}>
        {busy ? "Uploading…" : label}
      </Button>
    </>
  );
}
