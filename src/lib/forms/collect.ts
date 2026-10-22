import type { z } from "zod";

import { BLOCK_SCHEMAS, isBlockType } from "@/lib/validation/blocks";
import { arrayElement, objectShape, widgetOf } from "./introspect";

/** Every media id referenced by image fields anywhere in `value`, per the schema. */
export function collectMediaIds(
  schema: z.ZodType,
  value: unknown,
  out = new Set<number>(),
): Set<number> {
  const widget = widgetOf(schema);
  if ((widget === "image" || widget === "document") && typeof value === "number") out.add(value);
  if (widget === "list" && Array.isArray(value)) {
    const item = arrayElement(schema);
    for (const entry of value) collectMediaIds(item, entry, out);
  }
  if (widget === "blocks" && Array.isArray(value)) {
    for (const block of value as { type?: unknown }[]) {
      if (isBlockType(block?.type)) collectMediaIds(BLOCK_SCHEMAS[block.type], block, out);
    }
  }
  if (widget === "group" && value && typeof value === "object") {
    for (const [key, field] of Object.entries(objectShape(schema))) {
      collectMediaIds(field, (value as Record<string, unknown>)[key], out);
    }
  }
  return out;
}
