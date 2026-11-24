"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

type Choice = "granted" | "denied";

const STORAGE_KEY = "ke-consent";
const CHANGE_EVENT = "ke-consent-change";

function read(): Choice | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function write(choice: Choice) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage blocked (private mode): the choice lasts until the page is closed.
  }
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

/**
 * Consent banner plus GA4 and Microsoft Clarity. Nothing loads, and no cookie is set, until
 * the visitor accepts. Both are skipped when their ID is empty (Settings → Analytics) and
 * the whole component is switched off on staging (`enabled=false`) so test traffic never
 * reaches the live reports. The banner only appears when there is something to consent to.
 */
export function Analytics({
  enabled,
  ga4Id,
  clarityId,
  banner,
}: {
  enabled: boolean;
  ga4Id: string;
  clarityId: string;
  banner: { enabled: boolean; text: string; acceptLabel: string; declineLabel: string };
}) {
  // Stored choice. Unknown ("pending") on the server and during hydration.
  const stored = useSyncExternalStore(
    subscribe,
    () => read() ?? "none",
    () => "pending",
  );
  const hasTrackers = Boolean(ga4Id || clarityId);

  if (!enabled || !hasTrackers) return null;

  const showBanner = banner.enabled && stored === "none";
  // With the banner switched off in Settings there is nothing to click, so consent is implied.
  const granted = stored === "granted" || (!banner.enabled && stored !== "denied");

  return (
    <>
      {granted && ga4Id && (
        <>
          <Script
            id="ga4-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {granted && clarityId && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}
      {showBanner && (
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
      )}
    </>
  );
}
