import { z } from "zod";

import type { FieldMeta, FieldWidget } from "./meta";

/**
 * Minimal Zod v4 introspection for SchemaForm. Only the shapes our content schemas
 * use are supported; anything else falls back to a text input.
 */

type AnySchema = z.ZodType;

const WRAPPERS = new Set(["nullable", "optional", "default", "prefault", "pipe", "readonly"]);

export type Unwrapped = { inner: AnySchema; nullable: boolean; optional: boolean };

export function unwrap(schema: AnySchema): Unwrapped {
  let current = schema;
  let nullable = false;
  let optional = false;
  while (WRAPPERS.has(current.def.type)) {
    const def = current.def as unknown as { type: string; innerType?: AnySchema; in?: AnySchema };
    if (def.type === "nullable") nullable = true;
    if (def.type === "optional") optional = true;
    const next = def.type === "pipe" ? def.in : def.innerType;
    if (!next) break;
    current = next;
  }
  return { inner: current, nullable, optional };
}

/** Meta may sit on any wrapper layer (e.g. `.nullable().meta()` or `.meta().nullable()`). */
export function metaOf(schema: AnySchema): FieldMeta | undefined {
  let current: AnySchema | undefined = schema;
  while (current) {
    const meta = current.meta() as FieldMeta | undefined;
    if (meta?.label) return meta;
    if (!WRAPPERS.has(current.def.type)) return undefined;
    const def = current.def as unknown as { type: string; innerType?: AnySchema; in?: AnySchema };
    current = def.type === "pipe" ? def.in : def.innerType;
  }
  return undefined;
}

export function widgetOf(schema: AnySchema): FieldWidget {
  const explicit = metaOf(schema)?.widget;
  if (explicit) return explicit;
  const { inner } = unwrap(schema);
  const def = inner.def as unknown as { type: string; format?: string };
  switch (def.type) {
    case "string":
      if (def.format === "email") return "email";
      if (def.format === "url") return "url";
      return "text";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "enum":
      return "select";
    case "array":
      // A list of fixed choices (z.array(z.enum(...))) is a checkbox group, not a row list.
      return unwrap((inner as z.ZodArray).element as AnySchema).inner.def.type === "enum"
        ? "checkboxes"
        : "list";
    case "object":
      return "group";
    default:
      return "text";
  }
}

export function objectShape(schema: AnySchema): Record<string, AnySchema> {
  const { inner } = unwrap(schema);
  return inner.def.type === "object" ? (inner as z.ZodObject).shape : {};
}

export function arrayElement(schema: AnySchema): AnySchema {
  const { inner } = unwrap(schema);
  return (inner as z.ZodArray<AnySchema>).element;
}

export function enumOptions(schema: AnySchema): string[] {
  const { inner } = unwrap(schema);
  return inner.def.type === "enum" ? ((inner as z.ZodEnum).options as string[]) : [];
}

export function maxItems(schema: AnySchema): number | undefined {
  const { inner } = unwrap(schema);
  const checks = (
    inner.def as unknown as { checks?: { _zod: { def: { check: string; maximum?: number } } }[] }
  ).checks;
  return checks?.find((c) => c._zod.def.check === "max_length")?._zod.def.maximum;
}

/** The value from the outermost `.default()` layer, if any. */
function defaultOf(schema: AnySchema): unknown {
  let current: AnySchema | undefined = schema;
  while (current && WRAPPERS.has(current.def.type)) {
    const def = current.def as unknown as {
      type: string;
      defaultValue?: unknown;
      innerType?: AnySchema;
      in?: AnySchema;
    };
    if (def.type === "default") {
      const value = def.defaultValue;
      return typeof value === "function" ? (value as () => unknown)() : structuredClone(value);
    }
    current = def.type === "pipe" ? def.in : def.innerType;
  }
  return undefined;
}

/** Empty value for a schema: what a new list item or a missing setting starts as. */
export function emptyValueOf(schema: AnySchema): unknown {
  const explicit = defaultOf(schema);
  if (explicit !== undefined) return explicit;
  const { inner, nullable } = unwrap(schema);
  switch (inner.def.type) {
    case "string":
      // Nullable strings (e.g. an optional URL) start empty as null: "" would fail format checks.
      return nullable ? null : "";
    case "boolean":
      return false;
    case "array":
      return [];
    case "enum":
      return enumOptions(inner)[0];
    case "object":
      if (nullable) return null;
      return Object.fromEntries(
        Object.entries(objectShape(inner)).map(([key, value]) => [key, emptyValueOf(value)]),
      );
    default:
      return nullable ? null : undefined;
  }
}
