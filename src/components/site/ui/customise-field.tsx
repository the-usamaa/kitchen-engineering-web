"use client";

import { useId } from "react";

import { customiseCopy as copy } from "@/content/customise";

/**
 * The customisation box for product quotes: always visible, so it isn't missed. Posts
 * nothing by itself; the form reads `on` and the textarea named "customisation".
 */
export function CustomiseField({
  on,
  onChange,
  title = copy.product,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  title?: string;
}) {
  const id = useId();
  return (
    <div className="cust">
      <label className="cust-tick">
        <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
        <span>
          <b>{title}</b>
          <small>{copy.hint}</small>
        </span>
      </label>
      {on && (
        <div className="cust-body">
          <label htmlFor={id}>{copy.label}</label>
          <textarea
            id={id}
            name="customisation"
            rows={3}
            placeholder={copy.placeholder}
            maxLength={1000}
            autoFocus
          />
        </div>
      )}
    </div>
  );
}
