"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { WhatsAppLink } from "../ui/whatsapp-link";

/**
 * Fixed WhatsApp button: the pack's `ke-float` square with the WhatsApp bubble and three typing dots at its centre.
 * Rendered into <body> so no page wrapper can change what "fixed" is measured against, which
 * is what pushed it down beside the footer on some pages. Hides while the element matching
 * `hideWhen` is at least 40% visible.
 */
export function FloatingWhatsApp({
  number,
  message,
  hideWhen,
}: {
  number: string;
  message: string;
  hideWhen?: string;
}) {
  const [hide, setHide] = useState(false);
  // False on the server and during hydration, true after: the portal needs `document`.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const pathname = usePathname();

  useEffect(() => {
    const target = hideWhen ? document.querySelector(hideWhen) : null;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting), { threshold: 0.4 });
    io.observe(target);
    return () => {
      io.disconnect();
      setHide(false);
    };
  }, [hideWhen, pathname]);

  if (!mounted) return null;
  return createPortal(
    <WhatsAppLink
      number={number}
      message={message}
      className={hide ? "ke-float hide" : "ke-float"}
      ariaLabel="Chat with us on WhatsApp"
    >
      {/* WhatsApp's speech bubble with its tail, and three typing dots at the centre. */}
      <svg className="wa-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <path
          d="M16 3.5a12.5 12.5 0 0 0-10.8 18.8L3.5 28.5l6.4-1.7A12.5 12.5 0 1 0 16 3.5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle className="d1" cx="10.5" cy="16" r="1.9" />
        <circle className="d2" cx="16" cy="16" r="1.9" />
        <circle className="d3" cx="21.5" cy="16" r="1.9" />
      </svg>
    </WhatsAppLink>,
    document.body,
  );
}
