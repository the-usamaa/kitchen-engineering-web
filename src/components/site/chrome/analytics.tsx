"use client";

import { useSyncExternalStore } from "react";

import { CONSENT_STORAGE_KEY } from "@/lib/site/consent";

type Choice = "granted" | "denied";

type Trackers = {
  gtag?: (...args: unknown[]) => void;
  clarity?: (...args: unknown[]) => void;
};

const CHANGE_EVENT = "ke-consent-change";

function read(): Choice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function write(choice: Choice) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage blocked (private mode): the choice lasts until the page is closed.
  }
  // Tell the tags already on the page (tracking-tags.tsx).
  const { gtag, clarity } = window as unknown as Trackers;
  gtag?.("consent", "update", { analytics_storage: choice });
  clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: choice });
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The cookie banner. Shown until the visitor chooses, and only when there are trackers. */
export function CookieBanner({
  enabled,
  banner,
}: {
  enabled: boolean;
  banner: { enabled: boolean; text: string; acceptLabel: string; declineLabel: string };
}) {
  // Stored choice. Unknown ("pending") on the server and during hydration.
  const stored = useSyncExternalStore(
    subscribe,
    () => read() ?? "none",
    () => "pending",
  );

  if (!enabled || !banner.enabled || stored !== "none") return null;

  return (
    <div className="cookie-bar" role="region" aria-label="Cookies">
      <p>{banner.text}</p>
      <div className="cookie-bar__actions">
        <button
          type="button"
          className="cookie-bar__btn cookie-bar__btn--ghost"
          onClick={() => write("denied")}
        >
          {banner.declineLabel}
        </button>
        <button type="button" className="cookie-bar__btn" onClick={() => write("granted")}>
          {banner.acceptLabel}
        </button>
      </div>
    </div>
  );
}
