"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { WhatsAppLink } from "../ui/whatsapp-link";

/**
 * Fixed WhatsApp button, the motion pack's `ke-float` (typing bubble; the label opens on hover or
 * focus). Hides while the element matching `hideWhen` is at least 40% visible.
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

  return (
    <WhatsAppLink
      number={number}
      message={message}
      className={`ke-float${hide ? "hide" : ""}`}
      ariaLabel="Message us on WhatsApp"
    >
      <span className="ke-typing" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <b>Message us on WhatsApp</b>
    </WhatsAppLink>
  );
}
