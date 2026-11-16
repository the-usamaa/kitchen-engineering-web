"use client";

import { useId } from "react";
import { get, useController, useFormContext } from "react-hook-form";

import { controlClass, describedBy, FormControl } from "@/components/ui/form-control";
import { arrayElement, enumOptions, metaOf } from "@/lib/forms/introspect";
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

export function SelectWidget({ name, schema, label, help, hideLabel, nullable }: WidgetProps) {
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
        onChange={(e) => field.onChange(nullable && e.target.value === "" ? null : e.target.value)}
      >
        {nullable && <option value="">Not set</option>}
        {enumOptions(schema).map((option) => (
          <option key={option} value={option}>
            {optionLabels[option] ?? option}
          </option>
        ))}
      </select>
    </FormControl>
  );
}

/** Several fixed choices (an array of an enum) as a row of checkboxes. */
export function CheckboxesWidget({ name, schema, label, help }: WidgetProps) {
  const id = useId();
  const { field } = useController({ name });
  const error = useFieldError(name);
  const element = arrayElement(schema);
  const optionLabels = metaOf(schema)?.optionLabels ?? metaOf(element)?.optionLabels ?? {};
  const value = (field.value as string[] | undefined) ?? [];
  const toggle = (option: string, on: boolean) =>
    field.onChange(enumOptions(element).filter((o) => (o === option ? on : value.includes(o))));
  return (
    <fieldset className="flex flex-col gap-2" {...describedBy(id, help, error)}>
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {enumOptions(element).map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-primary size-4"
              checked={value.includes(option)}
              onChange={(e) => toggle(option, e.target.checked)}
              onBlur={field.onBlur}
            />
            {optionLabels[option] ?? option}
          </label>
        ))}
      </div>
      {help && (
        <p id={`${id}-help`} className="text-muted text-xs">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-danger text-xs">
          {error}
        </p>
      )}
    </fieldset>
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
