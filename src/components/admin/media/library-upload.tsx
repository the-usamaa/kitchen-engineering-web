"use client";

import { useRouter } from "next/navigation";

import { useToast } from "@/components/admin/toast-provider";
import { UploadButton } from "./upload-button";

export function LibraryUpload() {
  const router = useRouter();
  const { toast } = useToast();
  return (
    <UploadButton
      onUploaded={(item) => {
        toast("success", `Uploaded ${item.filename}. Remember to add alt text.`);
        router.refresh();
      }}
    />
  );
}
