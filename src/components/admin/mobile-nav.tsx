"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { Icon } from "./icons";

/**
 * Below `lg`: a sticky top bar and the sidebar in a modal <dialog> drawer. The dialog gives
 * focus trapping, Escape to close and an inert page for free; it closes on navigation.
 */
export function MobileNav({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <header className="bg-sidebar border-sidebar-border sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          {brand}
          <span className="text-sidebar-foreground text-sm font-semibold tracking-tight">
            Kitchen Engineering
          </span>
        </Link>
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          aria-label="Open menu"
          className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground -mr-2 flex size-10 items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 active:scale-[0.96]"
        >
          <Icon name="menu" />
        </button>
      </header>
      <dialog
        ref={dialog}
        aria-label="Admin menu"
        // Clicks on the backdrop land on the <dialog> itself; links inside close via pathname.
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="nav-drawer bg-sidebar m-0 h-dvh max-h-none w-[min(18rem,85vw)] max-w-none overflow-visible p-0 lg:hidden"
      >
        <div className="relative h-full">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close menu"
            className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground absolute top-4 right-3 z-10 flex size-9 items-center justify-center rounded-md"
          >
            <Icon name="close" />
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
