"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { listingCopy } from "@/content/listing";
import { SEARCH_BASE } from "@/lib/content/paths";
import { listingHref, MAX_SEARCH_LENGTH } from "@/lib/site/listing-url";
import { CloseIcon, SearchIcon } from "../ui/icons";
import { BtnLabel } from "../ui/site-button";

const SEARCH_PATH = SEARCH_BASE;

/**
 * Search field. On the search page results follow the typing (URL replaced after a short
 * pause); elsewhere it is a plain GET form to /search, which works without JS.
 */
export function SearchBox({
  defaultValue = "",
  live = false,
}: {
  defaultValue?: string;
  live?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = listingCopy.search;

  // Follow the URL when it changes elsewhere (popular terms, back/forward).
  // Our own pushes are skipped, so typing ahead of a slow response is never overwritten.
  const [seen, setSeen] = useState(defaultValue);
  const [pushed, setPushed] = useState(defaultValue);
  if (seen !== defaultValue) {
    setSeen(defaultValue);
    if (defaultValue !== pushed) setValue(defaultValue);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (live && !defaultValue) input.current?.focus({ preventScroll: true });
  }, [live, defaultValue]);

  const go = (q: string) => {
    setPushed(q.trim());
    router.replace(listingHref(SEARCH_PATH, { q: q.trim() }), { scroll: false });
  };

  return (
    <form
      className="sbox"
      action={SEARCH_PATH}
      role="search"
      onSubmit={(e) => {
        if (!live) return;
        e.preventDefault();
        clearTimeout(timer.current);
        go(value);
      }}
    >
      <SearchIcon className="mag" size={18} />
      <label className="sr-only" htmlFor="sInput">
        {copy.heading}
      </label>
      <input
        id="sInput"
        ref={input}
        name="q"
        type="search"
        value={value}
        maxLength={MAX_SEARCH_LENGTH}
        placeholder={copy.placeholder}
        autoComplete="off"
        onChange={(e) => {
          setValue(e.target.value);
          if (!live) return;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => go(e.target.value), 220);
        }}
      />
      {value && (
        <button
          type="button"
          className="x"
          aria-label={copy.clear}
          onClick={() => {
            setValue("");
            input.current?.focus();
            if (live) go("");
          }}
        >
          <CloseIcon size={14} />
        </button>
      )}
      {!live && (
        <button type="submit" className="btn btn-primary">
          <BtnLabel>{copy.submit}</BtnLabel>
        </button>
      )}
    </form>
  );
}
