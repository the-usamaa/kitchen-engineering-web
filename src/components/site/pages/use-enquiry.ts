"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { EnquiryService } from "@/config/constants";
import { loadTurnstile } from "../ui/turnstile";

export type EnquiryInput = {
  kind: "general" | "b2b";
  services: EnquiryService[];
  name: string;
  phone: string;
  email?: string;
  city?: string;
  business?: string;
  message: string;
  website?: string;
  fullContact?: boolean;
};

/**
 * Posts an enquiry to /api/enquiries/contact. Mounts the Turnstile widget into
 * `widgetRef` when a site key is configured, and exposes field errors from the server.
 */
export function useEnquiry(turnstileSiteKey: string | null) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;
    void loadTurnstile().then((ts) => {
      if (cancelled || !ts || !widgetRef.current || widgetId.current) return;
      widgetId.current = ts.render(widgetRef.current, {
        sitekey: turnstileSiteKey,
        callback: (t: string) => (token.current = t),
        "expired-callback": () => (token.current = undefined),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [turnstileSiteKey]);

  const submit = useCallback(async (input: EnquiryInput, failedText: string) => {
    setBusy(true);
    setFormError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const res = await fetch("/api/enquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          turnstileToken: token.current,
          referrer: document.referrer || undefined,
          utm: {
            source: params.get("utm_source") ?? undefined,
            medium: params.get("utm_medium") ?? undefined,
            campaign: params.get("utm_campaign") ?? undefined,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fields?: Record<string, string>;
      };
      if (res.ok && data.ok) {
        setFieldErrors({});
        setSent(true);
        return true;
      }
      setFieldErrors(data.fields ?? {});
      setFormError(data.error ?? failedText);
      return false;
    } catch {
      setFormError(failedText);
      return false;
    } finally {
      setBusy(false);
      if (widgetId.current) {
        token.current = undefined;
        window.turnstile?.reset(widgetId.current);
      }
    }
  }, []);

  const clearError = (key: string) =>
    setFieldErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)));

  return { widgetRef, busy, fieldErrors, setFieldErrors, formError, sent, submit, clearError };
}
