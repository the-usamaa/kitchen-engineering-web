"use client";

import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form-control";

/**
 * Shown when the set-password link couldn't be emailed (Resend not set up yet). The
 * link is a credential: it's shown once, never stored in a readable form, and works once.
 */
export function OneTimeLink({ link, expires }: { link: string; expires: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex flex-col gap-3">
      <Alert tone="info">
        Email isn&apos;t set up yet, so send this link to them yourself (for example on WhatsApp).
        It works once, expires in {expires}, and won&apos;t be shown again.
      </Alert>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={link}
          aria-label="Set-password link"
          onFocus={(e) => e.currentTarget.select()}
          className={`${controlClass} min-h-10 font-mono text-xs`}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={copy}
          className="shrink-0 whitespace-nowrap"
        >
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
    </div>
  );
}
