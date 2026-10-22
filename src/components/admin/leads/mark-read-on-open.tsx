"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { markEnquiryReadAction } from "@/lib/admin/enquiry-actions";

/** Marks a new enquiry read once it is actually viewed (not during render or prefetch). */
export function MarkReadOnOpen({ id }: { id: number }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    markEnquiryReadAction(id).then((result) => {
      if (result.ok && result.data.changed) router.refresh();
    });
  }, [id, router]);
  return null;
}
