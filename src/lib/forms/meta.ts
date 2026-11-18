/**
 * Form metadata attached to Zod schemas with `.meta(...)`. The dashboard's SchemaForm
 * walks a schema and renders each field from this, so validation, types and the edit
 * form all come from one definition. Safe to import in client code.
 */

export const FIELD_WIDGETS = [
  "text",
  "textarea",
  "rich_text",
  "url",
  "email",
  "tel",
  "number",
  "date",
  "select",
  "boolean",
  "image",
  "document",
  "relation",
  "list",
  "group",
  "checkboxes",
] as const;
export type FieldWidget = (typeof FIELD_WIDGETS)[number];

export type FieldMeta = {
  label: string;
  /** Omit to infer from the schema type (string → text, boolean → checkbox, array → list…). */
  widget?: FieldWidget;
  help?: string;
  placeholder?: string;
  /** Singular noun for list items, e.g. "Link" → "Add link". */
  itemLabel?: string;
  /** Display labels for enum values. */
  optionLabels?: Record<string, string>;
  /** For widget "relation": which records to pick from (ids, single or array). */
  relation?: RelationKind;
};

export const RELATION_KINDS = ["products", "caseStudies", "categories", "blogPosts"] as const;
export type RelationKind = (typeof RELATION_KINDS)[number];

/** Shorthand: `.meta(m("Site name", { help: "…" }))`. */
export const m = (label: string, extra: Omit<FieldMeta, "label"> = {}): FieldMeta => ({
  label,
  ...extra,
});
