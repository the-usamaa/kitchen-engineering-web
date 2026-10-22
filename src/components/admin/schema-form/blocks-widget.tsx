"use client";

import { useId, useState } from "react";
import { useController } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form-control";
import type { SectionBlockType } from "@/config/constants";
import { emptyValueOf } from "@/lib/forms/introspect";
import { BLOCK_CATALOGUE, BLOCK_SCHEMAS, isBlockType } from "@/lib/validation/blocks";
import { SchemaFields, type WidgetProps } from "./field-renderer";
import { useFieldError } from "./widgets";

type Block = { id: string; type: SectionBlockType; heading?: string } & Record<string, unknown>;

const LABELS = Object.fromEntries(BLOCK_CATALOGUE.map((b) => [b.type, b.label])) as Record<
  SectionBlockType,
  string
>;

const newBlockId = () => crypto.randomUUID().slice(0, 8);

export function newBlock(type: SectionBlockType): Block {
  return {
    ...(emptyValueOf(BLOCK_SCHEMAS[type]) as Record<string, unknown>),
    id: newBlockId(),
    type,
  } as Block;
}

/**
 * Ordered page sections. Each block's inputs come from its schema in BLOCK_SCHEMAS;
 * this widget only manages the list: add, reorder, duplicate, remove, collapse.
 */
export function BlocksWidget({ name, label, help }: WidgetProps) {
  const { field } = useController({ name });
  const blocks = (Array.isArray(field.value) ? field.value : []) as Block[];
  const error = useFieldError(name);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [toAdd, setToAdd] = useState<SectionBlockType>("rich_text");
  const selectId = useId();

  const update = (next: Block[]) => field.onChange(next);
  const move = (from: number, to: number) => {
    const next = [...blocks];
    const [block] = next.splice(from, 1);
    next.splice(to, 0, block);
    update(next);
  };
  const toggle = (id: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      {help && <p className="text-muted -mt-2 text-xs">{help}</p>}
      {blocks.length === 0 && (
        <p className="border-border text-muted rounded-md border border-dashed p-6 text-center text-sm">
          No sections yet. Add the first one below.
        </p>
      )}

      <ol className="flex flex-col gap-4">
        {blocks.map((block, index) => {
          const isCollapsed = collapsed.has(block.id);
          const known = isBlockType(block.type);
          return (
            <li key={block.id} className="border-border rounded-lg border">
              <div className="border-border bg-surface-muted/50 flex flex-wrap items-center gap-2 rounded-t-lg border-b px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggle(block.id)}
                  aria-expanded={!isCollapsed}
                  className="mr-auto flex min-w-0 items-center gap-2 text-left text-sm"
                >
                  <span aria-hidden className="text-muted">
                    {isCollapsed ? "▸" : "▾"}
                  </span>
                  <span className="font-medium">
                    {index + 1}. {known ? LABELS[block.type] : block.type}
                  </span>
                  {block.heading && <span className="text-muted truncate">— {block.heading}</span>}
                </button>
                <BlockButton
                  label="Move section up"
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  ↑
                </BlockButton>
                <BlockButton
                  label="Move section down"
                  disabled={index === blocks.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  ↓
                </BlockButton>
                <BlockButton
                  label="Duplicate section"
                  onClick={() => {
                    const next = [...blocks];
                    next.splice(index + 1, 0, { ...structuredClone(block), id: newBlockId() });
                    update(next);
                  }}
                >
                  Duplicate
                </BlockButton>
                <BlockButton
                  label="Remove section"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Remove section ${index + 1} (${known ? LABELS[block.type] : block.type})?`,
                      )
                    ) {
                      update(blocks.filter((_, i) => i !== index));
                    }
                  }}
                >
                  Remove
                </BlockButton>
              </div>
              {!isCollapsed && (
                <div className="p-4">
                  {known ? (
                    <SchemaFields
                      schema={BLOCK_SCHEMAS[block.type]}
                      prefix={`${name}.${index}`}
                      omit={["id", "type"]}
                    />
                  ) : (
                    <p className="text-danger text-sm">
                      Unknown section type “{String(block.type)}”. Remove it.
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {error && <p className="text-danger text-xs">{error}</p>}

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={selectId} className="text-sm font-medium">
            Add a section
          </label>
          <select
            id={selectId}
            value={toAdd}
            onChange={(e) => setToAdd(e.target.value as SectionBlockType)}
            className={`${controlClass} min-h-10`}
          >
            {BLOCK_CATALOGUE.map((b) => (
              <option key={b.type} value={b.type}>
                {b.label} — {b.description}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => update([...blocks, newBlock(toAdd)])}
        >
          Add section
        </Button>
      </div>
    </fieldset>
  );
}

function BlockButton({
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
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="text-muted hover:bg-surface hover:text-foreground rounded px-2 py-1 text-xs disabled:opacity-40"
    >
      {children}
    </button>
  );
}
