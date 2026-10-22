"use client";

import { useController } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { arrayElement, emptyValueOf, maxItems, metaOf, widgetOf } from "@/lib/forms/introspect";
import { FieldRenderer, type WidgetProps } from "./field-renderer";
import { useFieldError } from "./widgets";

/**
 * Ordered list of items (strings or objects). Works on the whole array value, so it
 * handles primitive lists too (RHF's useFieldArray only supports object items).
 */
export function ListWidget({ name, schema, label, help }: WidgetProps) {
  const { field } = useController({ name });
  const items = (Array.isArray(field.value) ? field.value : []) as unknown[];
  const element = arrayElement(schema);
  const max = maxItems(schema);
  const itemLabel = metaOf(schema)?.itemLabel ?? "item";
  const isGroup = widgetOf(element) === "group";
  const error = useFieldError(name);

  const update = (next: unknown[]) => field.onChange(next);
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    update(next);
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      {help && <p className="text-muted -mt-1 text-xs">{help}</p>}

      {items.length === 0 && <p className="text-muted text-sm">None yet.</p>}

      <ol className="flex flex-col gap-3">
        {items.map((_, index) => (
          <li
            // Index keys are fine: every input is controlled from the array value.
            key={index}
            className="border-border bg-surface-muted/40 flex flex-col gap-3 rounded-md border p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted text-xs font-medium">
                {itemLabel} {index + 1}
              </span>
              <div className="flex gap-1">
                <ItemButton
                  label="Move up"
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  ↑
                </ItemButton>
                <ItemButton
                  label="Move down"
                  disabled={index === items.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  ↓
                </ItemButton>
                <ItemButton
                  label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                  onClick={() => update(items.filter((__, i) => i !== index))}
                >
                  Remove
                </ItemButton>
              </div>
            </div>
            <FieldRenderer name={`${name}.${index}`} schema={element} hideLabel={isGroup} />
          </li>
        ))}
      </ol>

      {error && <p className="text-danger text-xs">{error}</p>}

      <div>
        <Button
          type="button"
          variant="secondary"
          disabled={max !== undefined && items.length >= max}
          onClick={() => update([...items, emptyValueOf(element)])}
        >
          Add {itemLabel.toLowerCase()}
        </Button>
      </div>
    </fieldset>
  );
}

function ItemButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="text-muted hover:bg-surface hover:text-foreground rounded px-2 py-1 text-xs disabled:opacity-40"
    >
      {children}
    </button>
  );
}
