"use client";

import { useState } from "react";

/** WhatsApp share (the channel this audience uses) and a copy-link button. */
export function ShareLinks({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: { share: string; whatsapp: string; copy: string; copied: string };
}) {
  const [done, setDone] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      /* clipboard blocked: the link is still visible in the address bar */
    }
  };
  return (
    <div className="bl-share">
      <span className="site-label">{labels.share}</span>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="site-link">
        {labels.whatsapp}
      </a>
      <button type="button" className="site-link" onClick={copy} aria-live="polite">
        {done ? labels.copied : labels.copy}
      </button>
    </div>
  );
}
