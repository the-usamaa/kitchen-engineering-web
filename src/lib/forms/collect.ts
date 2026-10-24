import type { z } from "zod";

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
  if (widget === "group" && value && typeof value === "object") {
    for (const [key, field] of Object.entries(objectShape(schema))) {
      collectMediaIds(field, (value as Record<string, unknown>)[key], out);
    }
  }
  return out;
}
