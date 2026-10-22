import sanitizeHtml from "sanitize-html";
import type { z } from "zod";

import { arrayElement, objectShape, widgetOf } from "@/lib/forms/introspect";
import { BLOCK_SCHEMAS, isBlockType } from "@/lib/validation/blocks";

/**
 * The only HTML the rich-text editor can produce, and the only HTML we store or render
 * (docs/04). Anything else — scripts, styles, event handlers, iframes — is dropped.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "h2",
    "h3",
    "h4",
    "strong",
    "em",
    "a",
    "ul",
    "ol",
    "li",
    "blockquote",
    "br",
    "hr",
  ],
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  transformTags: {
    // Old <b>/<i> pasted from Word become the semantic tags we allow.
    b: "strong",
    i: "em",
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        href: attribs.href ?? "",
        ...(attribs.target === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {}),
      },
    }),
  },
  exclusiveFilter: (frame) =>
    frame.tag === "p" && !frame.text.trim() && !frame.mediaChildren.length,
};

export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, OPTIONS).trim();
}

/**
 * Returns `value` with every field the schema marks as rich text sanitized, at any
 * depth (groups and lists included). Used by every Server Action that saves content.
 */
export function sanitizeRichTextFields<T>(schema: z.ZodType, value: T): T {
  const widget = widgetOf(schema);
  if (widget === "rich_text")
    return (typeof value === "string" ? sanitizeRichText(value) : value) as T;
  if (widget === "list" && Array.isArray(value)) {
    const item = arrayElement(schema);
    return value.map((entry) => sanitizeRichTextFields(item, entry)) as T;
  }
  if (widget === "blocks" && Array.isArray(value)) {
    return value.map((block: { type?: unknown }) =>
      isBlockType(block?.type) ? sanitizeRichTextFields(BLOCK_SCHEMAS[block.type], block) : block,
    ) as T;
  }
  if (widget === "group" && value && typeof value === "object") {
    const shape = objectShape(schema);
    const out: Record<string, unknown> = { ...(value as Record<string, unknown>) };
    for (const [key, field] of Object.entries(shape))
      out[key] = sanitizeRichTextFields(field, out[key]);
    return out as T;
  }
  return value;
}
