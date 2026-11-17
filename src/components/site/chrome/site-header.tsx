"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { headerState } from "@/lib/site/motion";
import { BtnLabel, btnClass } from "../ui/site-button";
import { MenuIcon, SearchIcon, WhatsAppIcon } from "../ui/icons";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { MobileDrawer } from "./mobile-drawer";

export type NavItem = { label: string; href: string };
export type Logo = { src: string; width: number; height: number };

/** Transparent over the hero, frosted after 30 px, hides on scroll down, back on scroll up. */
export function SiteHeader({
  nav,
  cta,
  logo,
  whatsappNumber,
  whatsappMessage,
  phoneTel,
}: {
  nav: NavItem[];
  cta: NavItem;
  logo: Logo;
  whatsappNumber: string;
  whatsappMessage: string;
  phoneTel: string;
}) {
  const pathname = usePathname();
  const solid = pathname !== "/";
  const [glass, setGlass] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const navEl = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<HTMLElement | null>(null);
  // The highlight glides to the hovered link, or rests under the current page.
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);
  const locked = useRef(false);
  useEffect(() => {
    locked.current = open;
  }, [open]);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const next = headerState(lastY.current, y, { locked: locked.current });
      setGlass(next.glass);
      if (next.hidden !== null) setHidden(next.hidden);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Back/forward cache restores the page mid-scroll: never leave the header stranded.
    window.addEventListener("pageshow", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pageshow", onScroll);
    };
  }, []);

  useEffect(() => {
    const nav = navEl.current;
    const target = hover ?? nav?.querySelector<HTMLElement>("a.on") ?? null;
    if (!nav || !target) return setInd(null);
    setInd({ x: target.offsetLeft, w: target.offsetWidth });
  }, [hover, pathname]);
  const indStyle = {
    "--x": `${ind?.x ?? 0}px`,
    "--w": `${ind?.w ?? 0}px`,
    opacity: ind ? 1 : 0,
  } as React.CSSProperties;

  const close = useCallback(() => setOpen(false), []);
  const cls = ["site-header", glass && "glass", solid && "solid", hidden && !open && "is-hidden"]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={cls}>
        <div className="site-wrap">
          <Link href="/" className="logo" aria-label="Kitchen Engineering home">
            <Image
              src={logo.src}
              alt="Kitchen Engineering"
              width={126}
              height={32}
              priority
              unoptimized
            />
          </Link>
          <nav className="nav" aria-label="Main" ref={navEl} onPointerLeave={() => setHover(null)}>
            <span className="nav-ind" style={indStyle} aria-hidden="true" />
            {nav.map((n, i) => {
              const current =
                n.href !== "/" && (pathname === n.href || pathname.startsWith(n.href + "/"));
              return (
                <Link
                  key={n.href + n.label}
                  href={n.href}
                  aria-current={current ? "page" : undefined}
                  className={current ? "on" : undefined}
                  style={{ "--i": i } as React.CSSProperties}
                  onPointerEnter={(e) => setHover(e.currentTarget)}
                  onFocus={(e) => setHover(e.currentTarget)}
                  onBlur={() => setHover(null)}
                >
                  <span className="nav-t" data-t={n.label}>
                    <span>{n.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="head-r">
            <Link
              href="/search"
              className={btnClass("ghost", "sm", true, "wa-head")}
              aria-label="Search equipment"
            >
              <SearchIcon size={16} />
            </Link>
            <WhatsAppLink
              number={whatsappNumber}
              message={whatsappMessage}
              className={btnClass("ghost", "sm", true, "wa-head")}
              ariaLabel="Message us on WhatsApp"
            >
              <WhatsAppIcon />
            </WhatsAppLink>
            <Link href={cta.href} className={btnClass("primary", "sm", false, "quote")}>
              <BtnLabel>{cta.label}</BtnLabel>
            </Link>
            <button
              type="button"
              className="menu-btn"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="drawer"
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>
      {solid && <div className="header-spacer" aria-hidden="true" />}
      <MobileDrawer
        open={open}
        onClose={close}
        nav={nav}
        logo={logo}
        whatsappNumber={whatsappNumber}
        whatsappMessage={whatsappMessage}
        phoneTel={phoneTel}
      />
    </>
  );
}
