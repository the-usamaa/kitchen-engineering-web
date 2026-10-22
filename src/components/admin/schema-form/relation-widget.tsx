"use client";

import { useEffect, useId, useState } from "react";
import { useController } from "react-hook-form";

import { controlClass, FormControl } from "@/components/ui/form-control";
import { metaOf, unwrap } from "@/lib/forms/introspect";
import type { RelationKind } from "@/lib/forms/meta";
import type { WidgetProps } from "./field-renderer";
import { useFieldError } from "./widgets";

type Option = { id: number; label: string; status: string };

// One fetch per kind per page view, shared by every field that needs it.
const cache = new Map<RelationKind, Promise<Option[]>>();
function loadOptions(kind: RelationKind): Promise<Option[]> {
  if (!cache.has(kind)) {
    cache.set(
      kind,
      fetch(`/api/admin/options?kind=${kind}`)
        .then((r) => (r.ok ? (r.json() as Promise<{ options: Option[] }>) : { options: [] }))
        .then((d) => d.options)
        .catch(() => {
          cache.delete(kind);
          return [];
        }),
    );
  }
  return cache.get(kind)!;
}

const statusNote = (o: Option) => (o.status === "published" ? "" : ` (${o.status})`);

/** Pick one record (number id) or several (array of ids), per the schema's type. */
export function RelationWidget({ name, schema, label, help }: WidgetProps) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  const kind = metaOf(schema)?.relation ?? "products";
  const multiple = unwrap(schema).inner.def.type === "array";
  const [options, setOptions] = useState<Option[] | null>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let active = true;
    loadOptions(kind).then((loaded) => active && setOptions(loaded));
    return () => {
      active = false;
    };
  }, [kind]);

  if (!multiple) {
    return (
      <FormControl id={id} label={label} help={help} error={error}>
        <select
          id={id}
          className={`${controlClass} min-h-10`}
          value={typeof field.value === "number" ? String(field.value) : ""}
          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
          onBlur={field.onBlur}
        >
          <option value="">{options ? "None" : "Loading…"}</option>
          {options?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
              {statusNote(o)}
            </option>
          ))}
        </select>
      </FormControl>
    );
  }

  const selected = new Set(Array.isArray(field.value) ? (field.value as number[]) : []);
  const toggle = (optionId: number) => {
    const next = new Set(selected);
    if (next.has(optionId)) next.delete(optionId);
    else next.add(optionId);
    // Keep the original order of already-chosen items; new ones go last.
    const ordered = [...((field.value as number[] | undefined) ?? []).filter((v) => next.has(v))];
    if (!selected.has(optionId)) ordered.push(optionId);
    field.onChange(ordered);
  };
  const visible =
    options?.filter((o) => o.label.toLowerCase().includes(filter.toLowerCase())) ?? [];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium">
        {label} <span className="text-muted font-normal">({selected.size} chosen)</span>
      </legend>
      {help && <p className="text-muted -mt-1 text-xs">{help}</p>}
      <input
        type="search"
        aria-label={`Filter ${label.toLowerCase()}`}
        placeholder="Filter…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className={`${controlClass} min-h-9`}
      />
      <div className="border-border max-h-56 overflow-y-auto rounded-md border p-2">
        {!options && <p className="text-muted text-sm">Loading…</p>}
        {options && visible.length === 0 && <p className="text-muted text-sm">Nothing found.</p>}
        {visible.map((o) => (
          <label
            key={o.id}
            className="hover:bg-surface-muted flex items-center gap-2 rounded px-2 py-1 text-sm"
          >
            <input
              type="checkbox"
              className="accent-primary size-4"
              checked={selected.has(o.id)}
              onChange={() => toggle(o.id)}
            />
            {o.label}
            <span className="text-muted text-xs">{statusNote(o)}</span>
          </label>
        ))}
      </div>
      {error && <p className="text-danger text-xs">{error}</p>}
    </fieldset>
  );
}
