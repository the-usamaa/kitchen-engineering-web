"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { BtnLabel, btnClass } from "../ui/site-button";
import { CloseIcon, PhoneIcon, WhatsAppIcon } from "../ui/icons";
import { WhatsAppLink } from "../ui/whatsapp-link";
import type { Logo, NavItem } from "./site-header";

export function MobileDrawer({
  open,
  onClose,
  nav,
  logo,
  whatsappNumber,
  whatsappMessage,
  phoneTel,
}: {
  open: boolean;
  onClose: () => void;
  nav: NavItem[];
  logo: Logo;
  whatsappNumber: string;
  whatsappMessage: string;
  phoneTel: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div className={`drawer${open ? " open" : ""}`} id="drawer" aria-hidden={!open}>
      <div className="scrim" onClick={onClose} />
      <div className="panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="p-head">
          <Image
            src={logo.src}
            alt="Kitchen Engineering"
            width={110}
            height={28}
            style={{ height: 28, width: "auto" }}
            unoptimized
          />
          <button
            ref={closeRef}
            type="button"
            className="menu-btn"
            style={{ display: "inline-flex" }}
            onClick={onClose}
            aria-label="Close menu"
          >
            <CloseIcon size={24} />
          </button>
        </div>
        <nav aria-label="Mobile">
          {nav.map((n) => (
            <Link key={n.href + n.label} href={n.href} onClick={onClose}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-foot">
          <WhatsAppLink
            number={whatsappNumber}
            message={whatsappMessage}
            className={btnClass("primary")}
          >
            <WhatsAppIcon />
            <BtnLabel>WhatsApp us</BtnLabel>
          </WhatsAppLink>
          <a href={`tel:${phoneTel}`} className={btnClass("ghost")}>
            <PhoneIcon />
            <BtnLabel>Call</BtnLabel>
          </a>
        </div>
      </div>
    </div>
  );
}
