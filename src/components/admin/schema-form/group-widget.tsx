"use client";

import { useController } from "react-hook-form";

import { emptyValueOf, unwrap } from "@/lib/forms/introspect";
import { SchemaFields, type WidgetProps } from "./field-renderer";

/** A nested object. Nullable groups (e.g. an optional button) get an on/off switch. */
export function GroupWidget({ name, schema, label, help, nullable, hideLabel }: WidgetProps) {
  const { field } = useController({ name });
  const enabled = field.value !== null && field.value !== undefined;

  return (
    <fieldset className="border-border flex flex-col gap-4 rounded-md border p-4">
      <legend className={hideLabel ? "sr-only" : "px-1 text-sm font-medium"}>{label}</legend>
      {help && <p className="text-muted -mt-2 text-xs">{help}</p>}
      {nullable && (
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-primary size-4"
            checked={enabled}
            onChange={(e) =>
              field.onChange(e.target.checked ? emptyValueOf(unwrap(schema).inner) : null)
            }
          />
          Show {label.toLowerCase()}
        </label>
      )}
      {enabled && <SchemaFields schema={schema} prefix={name} />}
    </fieldset>
  );
}
