"use client";

import { useId } from "react";
import { get, useController, useFormContext } from "react-hook-form";

import { controlClass, describedBy, FormControl } from "@/components/ui/form-control";
import { enumOptions, metaOf } from "@/lib/forms/introspect";
import type { WidgetProps } from "./field-renderer";

export function useFieldError(name: string): string | undefined {
  const { formState } = useFormContext();
  const error = get(formState.errors, name);
  return error?.message ?? error?.root?.message;
}

export function TextWidget({
  name,
  label,
  help,
  placeholder,
  nullable,
  hideLabel,
  type,
}: WidgetProps & { type: "text" | "url" | "email" | "tel" | "date" }) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  return (
    <FormControl id={id} label={label} help={help} error={error} hideLabel={hideLabel}>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        className={`${controlClass} min-h-10`}
        {...describedBy(id, help, error)}
        {...field}
        value={(field.value as string | null | undefined) ?? ""}
        onChange={(e) => field.onChange(nullable && e.target.value === "" ? null : e.target.value)}
      />
    </FormControl>
  );
}

export function TextareaWidget({
  name,
  label,
  help,
  placeholder,
  hideLabel,
  rows = 4,
}: WidgetProps & { rows?: number }) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  return (
    <FormControl id={id} label={label} help={help} error={error} hideLabel={hideLabel}>
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        className={`${controlClass} py-2`}
        {...describedBy(id, help, error)}
        {...field}
        value={(field.value as string | null | undefined) ?? ""}
      />
    </FormControl>
  );
}

export function NumberWidget({ name, label, help, nullable, hideLabel }: WidgetProps) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  return (
    <FormControl id={id} label={label} help={help} error={error} hideLabel={hideLabel}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        className={`${controlClass} min-h-10`}
        {...describedBy(id, help, error)}
        {...field}
        value={(field.value as number | null | undefined) ?? ""}
        onChange={(e) =>
          field.onChange(
            e.target.value === "" ? (nullable ? null : undefined) : Number(e.target.value),
          )
        }
      />
    </FormControl>
  );
}

export function SelectWidget({ name, schema, label, help, hideLabel }: WidgetProps) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  const optionLabels = metaOf(schema)?.optionLabels ?? {};
  return (
    <FormControl id={id} label={label} help={help} error={error} hideLabel={hideLabel}>
      <select
        id={id}
        className={`${controlClass} min-h-10`}
        {...describedBy(id, help, error)}
        {...field}
        value={(field.value as string | undefined) ?? ""}
      >
        {enumOptions(schema).map((option) => (
          <option key={option} value={option}>
            {optionLabels[option] ?? option}
          </option>
        ))}
      </select>
    </FormControl>
  );
}

export function BooleanWidget({ name, label, help }: WidgetProps) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex items-start gap-3 text-sm font-medium">
        <input
          id={id}
          type="checkbox"
          className="accent-primary mt-0.5 size-4"
          {...describedBy(id, help, error)}
          {...field}
          value={undefined}
          checked={Boolean(field.value)}
          onChange={(e) => field.onChange(e.target.checked)}
        />
        {label}
      </label>
      {help && (
        <p id={`${id}-help`} className="text-muted pl-7 text-xs">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-danger pl-7 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
