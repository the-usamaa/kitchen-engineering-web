import { describe, expect, it } from "vitest";
import type { z } from "zod";

import { pageFieldSchemas } from "@/config/page-fields";
import { arrayElement, objectShape, widgetOf } from "@/lib/forms/introspect";
import { BLOCK_SCHEMAS } from "@/lib/validation/blocks";
import { caseStudyContentSchema } from "@/lib/validation/case-study";
import { categoryContentSchema, productContentSchema } from "@/lib/validation/catalogue";
import { settingsSchemas } from "@/lib/validation/settings";
import { MEDIA_ID_KEY, sniffMime } from "./rules";

const bytes = (...parts: (string | number[])[]) =>
  new Uint8Array(
    parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)),
  );

describe("sniffMime", () => {
  it.each([
    ["jpeg", bytes([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg"],
    ["png", bytes([0x89], "PNG\r\n\x1a\n"), "image/png"],
    ["webp", bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 "), "image/webp"],
    ["avif", bytes([0, 0, 0, 0x1c], "ftypavif"), "image/avif"],
    ["pdf", bytes("%PDF-1.7"), "application/pdf"],
  ])("detects %s from bytes", (_name, input, expected) => {
    expect(sniffMime(input)).toBe(expected);
  });

  it.each([
    ["svg", bytes('<svg xmlns="http://www.w3.org/2000/svg">')],
    ["html", bytes("<!doctype html><script>")],
    ["gif", bytes("GIF89a")],
    ["empty", bytes()],
  ])("rejects %s", (_name, input) => {
    expect(sniffMime(input)).toBeNull();
  });
});

// Stored in their own table columns and checked by name in findMediaUsage, so they are
// not found by the JSON key convention. Add a field here only alongside that query.
const COLUMN_CHECKED = new Set(["galleryIds"]);

describe("media id naming convention", () => {
  // findMediaUsage searches JSON by key name; an image field that breaks the convention
  // could have its file deleted while still in use.
  const imageFieldNames = (schema: z.ZodType, out: string[] = []): string[] => {
    for (const [key, field] of Object.entries(objectShape(schema))) {
      const widget = widgetOf(field);
      if (widget === "image" || widget === "document") out.push(key);
      if (widget === "group") imageFieldNames(field, out);
      if (widget === "list") {
        const item = arrayElement(field);
        if (widgetOf(item) === "group") imageFieldNames(item, out);
        if (widgetOf(item) === "image" || widgetOf(item) === "document") out.push(key);
      }
    }
    return out;
  };

  it.each(
    [
      ...Object.values(settingsSchemas),
      ...Object.values(pageFieldSchemas),
      ...Object.values(BLOCK_SCHEMAS),
      caseStudyContentSchema,
      productContentSchema,
      categoryContentSchema,
    ].map((s, i) => [i, s]),
  )("schema #%i image fields match MEDIA_ID_KEY", (_i, schema) => {
    for (const name of imageFieldNames(schema as z.ZodType)) {
      if (COLUMN_CHECKED.has(name)) continue;
      expect(name).toMatch(MEDIA_ID_KEY);
    }
  });
});
