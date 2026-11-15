"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { WhatsAppIcon } from "../ui/icons";
import { WhatsAppLink } from "../ui/whatsapp-link";

/** Fixed WhatsApp button; hides while the element matching `hideWhen` is at least 40% visible. */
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
      className={`wa-float${hide ? " hide" : ""}`}
      ariaLabel="Message us on WhatsApp"
    >
      <i className="mk" />
      <WhatsAppIcon />
    </WhatsAppLink>
  );
}
