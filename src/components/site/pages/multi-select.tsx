"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

import { ChevronIcon, CloseIcon } from "../ui/icons";

/** Dropdown of checkboxes; what's picked shows as removable pills in the box. */
export function MultiSelect<T extends string>({
  label,
  hint,
  placeholder,
  options,
  value,
  onChange,
  error,
  toggleRef,
}: {
  label: string;
  hint: string;
  placeholder: string;
  options: readonly T[];
  value: T[];
  onChange: (value: T[]) => void;
  error?: string;
  toggleRef: RefObject<HTMLButtonElement | null>;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  // Kept in the order of `options`, however they were picked.
  const toggle = (option: T) =>
    onChange(options.filter((o) => (o === option ? !value.includes(o) : value.includes(o))));

  return (
    <div
      className="pg-field pg-select"
      ref={rootRef}
      role="group"
      aria-labelledby={`${id}-label`}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        setOpen(false);
        toggleRef.current?.focus();
      }}
      onBlur={(e) => {
        // Safari reports no target when a click doesn't move focus; the outside-click handles that.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <span className="pg-fl" id={`${id}-label`}>
        {label} <span className="pg-muted">{hint}</span>
      </span>
      <div className="pg-select-anchor">
        <div
          className="pg-select-box"
          data-open={open || undefined}
          data-invalid={error ? true : undefined}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen((o) => !o);
          }}
        >
          {value.map((v) => (
            <button
              key={v}
              type="button"
              className="pg-pill"
              aria-label={`Remove ${v}`}
              onClick={() => {
                toggle(v);
                toggleRef.current?.focus();
              }}
            >
              {v}
              <CloseIcon size={12} />
            </button>
          ))}
          <button
            ref={toggleRef}
            type="button"
            className="pg-select-toggle"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-describedby={error ? `${id}-err` : undefined}
            aria-label={value.length ? `Add or remove: ${label}` : `${placeholder}: ${label}`}
            onClick={() => setOpen((o) => !o)}
          >
            <span>{value.length ? "" : placeholder}</span>
            <ChevronIcon />
          </button>
        </div>
        <div className="pg-select-list" id={`${id}-list`} hidden={!open} data-lenis-prevent>
          {options.map((option) => (
            <label key={option} className="pg-option">
              <input
                type="checkbox"
                value={option}
                checked={value.includes(option)}
                onChange={() => toggle(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
      {error && (
        <span className="pg-err" id={`${id}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}
