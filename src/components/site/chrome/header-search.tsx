"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { SearchIcon } from "../ui/icons";

type Hit = { title: string; href: string; category: string; image: string | null };

/** Search in the header: opens an input with live product matches; Enter opens the full results. */
export function HeaderSearch() {
  const router = useRouter();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [total, setTotal] = useState(0);
  const term = q.trim();

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: ctl.signal,
        });
        const json = (await res.json()) as { items: Hit[]; total?: number };
        setHits(json.items);
        setTotal(json.total ?? json.items.length);
      } catch {
        /* aborted or offline: keep the last results */
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [term]);

  const close = () => {
    setOpen(false);
    setQ("");
    setHits(null);
  };
  const all = `/search?q=${encodeURIComponent(term)}`;
  const showHits = open && term.length >= 2 && hits !== null;

  return (
    <div className={open ? "hs open" : "hs"} ref={root}>
      <button
        type="button"
        className="hs-toggle"
        aria-label={open ? "Close search" : "Open search"}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <SearchIcon size={18} />
      </button>
      <div className="hs-panel">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (term) {
              router.push(all);
              close();
            }
          }}
        >
          <input
            ref={input}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && close()}
            placeholder="Search equipment"
            aria-label="Search equipment"
            aria-controls={`${id}-list`}
            autoComplete="off"
            maxLength={80}
            tabIndex={open ? 0 : -1}
          />
          <button
            type={open && term ? "submit" : "button"}
            className="hs-btn"
            aria-label={open && term ? "Search" : "Open search"}
            aria-expanded={open}
            onClick={() => !open && setOpen(true)}
          >
            <SearchIcon size={16} />
          </button>
        </form>
        {showHits && (
          <ul className="hs-list" id={`${id}-list`}>
            {hits.length === 0 ? (
              <li className="hs-empty">No equipment matches “{term}”.</li>
            ) : (
              <>
                {hits.map((h) => (
                  <li key={h.href}>
                    <Link href={h.href} onClick={close}>
                      <span className="hs-img">
                        {h.image && <Image src={h.image} alt="" fill sizes="44px" />}
                      </span>
                      <span>
                        <b>{h.title}</b>
                        <small>{h.category}</small>
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={all} className="hs-all" onClick={close}>
                    See all {total} results
                  </Link>
                </li>
              </>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
