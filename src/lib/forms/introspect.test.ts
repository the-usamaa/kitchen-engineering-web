import { describe, expect, it } from "vitest";
import { z } from "zod";

import { pageFieldSchemas } from "@/config/page-fields";
import { BLOCK_SCHEMAS } from "@/lib/validation/blocks";
import { caseStudyContentSchema } from "@/lib/validation/case-study";
import { categoryContentSchema, productContentSchema } from "@/lib/validation/catalogue";
import { settingsSchemas } from "@/lib/validation/settings";
import { arrayElement, emptyValueOf, maxItems, metaOf, objectShape, widgetOf } from "./introspect";
import { m } from "./meta";

describe("schema introspection", () => {
  it("infers widgets from types", () => {
    expect(widgetOf(z.string())).toBe("text");
    expect(widgetOf(z.email())).toBe("email");
    expect(widgetOf(z.url().nullable())).toBe("url");
    expect(widgetOf(z.boolean())).toBe("boolean");
    expect(widgetOf(z.enum(["a", "b"]))).toBe("select");
    expect(widgetOf(z.array(z.string()))).toBe("list");
    expect(widgetOf(z.object({ a: z.string() }).nullable())).toBe("group");
  });

  it("prefers explicit widgets and finds meta through wrappers", () => {
    const schema = z
      .string()
      .meta(m("Body", { widget: "textarea" }))
      .optional();
    expect(widgetOf(schema)).toBe("textarea");
    expect(metaOf(schema)?.label).toBe("Body");
  });

  it("reads array limits and elements", () => {
    const schema = z.array(z.object({ a: z.string() })).max(4);
    expect(maxItems(schema)).toBe(4);
    expect(Object.keys(objectShape(arrayElement(schema)))).toEqual(["a"]);
  });

  it("uses .default() values when building empty values", () => {
    expect(emptyValueOf(z.number().int().default(3))).toBe(3);
    expect(emptyValueOf(z.array(z.number()).default([]))).toEqual([]);
  });

  it("builds empty values", () => {
    const schema = z.object({
      s: z.string(),
      b: z.boolean(),
      l: z.array(z.string()),
      n: z.number().nullable(),
      g: z.object({ x: z.string() }).nullable(),
      e: z.enum(["one", "two"]),
    });
    expect(emptyValueOf(schema)).toEqual({ s: "", b: false, l: [], n: null, g: null, e: "one" });
  });

  it.each([
    ...Object.entries(settingsSchemas).map(([k, s]) => [`settings.${k}`, s] as const),
    ...Object.entries(pageFieldSchemas).map(([k, s]) => [`page.${k}`, s] as const),
    ...Object.entries(BLOCK_SCHEMAS).map(([k, s]) => [`block.${k}`, s] as const),
    ["caseStudy", caseStudyContentSchema] as const,
    ["product", productContentSchema] as const,
    ["category", categoryContentSchema] as const,
  ])("every field of %s has a label (recursively)", (_name, schema) => {
    const visit = (s: z.ZodType, path: string) => {
      for (const [key, field] of Object.entries(objectShape(s))) {
        // Block internals and fields with custom editors (parent pickers) are never generated.
        if (key === "id" || key === "type" || key === "parentId") continue;
        expect(metaOf(field)?.label, `${path}.${key}`).toBeTruthy();
        const widget = widgetOf(field);
        if (widget === "group") visit(field, `${path}.${key}`);
        if (widget === "list") {
          const item = arrayElement(field);
          if (widgetOf(item) === "group") visit(item, `${path}.${key}[]`);
          else expect(metaOf(item)?.label, `${path}.${key}[]`).toBeTruthy();
        }
      }
    };
    visit(schema, "");
  });
});
