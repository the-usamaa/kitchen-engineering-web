"use client";

import type { z } from "zod";

import { metaOf, objectShape, unwrap, widgetOf } from "@/lib/forms/introspect";
import { GroupWidget } from "./group-widget";
import { ImageWidget } from "./image-widget";
import { ListWidget } from "./list-widget";
import { BooleanWidget, NumberWidget, SelectWidget, TextareaWidget, TextWidget } from "./widgets";

export type WidgetProps = {
  name: string;
  schema: z.ZodType;
  label: string;
  help?: string;
  placeholder?: string;
  nullable: boolean;
  /** List items hide their label when the list already says what they are. */
  hideLabel?: boolean;
};

/** Renders one schema field by its widget (explicit meta, or inferred from the type). */
export function FieldRenderer({
  name,
  schema,
  hideLabel,
}: {
  name: string;
  schema: z.ZodType;
  hideLabel?: boolean;
}) {
  const meta = metaOf(schema);
  const props: WidgetProps = {
    name,
    schema,
    label: meta?.label ?? name,
    help: meta?.help,
    placeholder: meta?.placeholder,
    nullable: unwrap(schema).nullable,
    hideLabel,
  };

  switch (widgetOf(schema)) {
    case "textarea":
      return <TextareaWidget {...props} />;
    // Rich text gets a Tiptap editor with the coded-page editors; HTML textarea until then.
    case "rich_text":
      return <TextareaWidget {...props} rows={8} />;
    case "url":
      return <TextWidget {...props} type="url" />;
    case "email":
      return <TextWidget {...props} type="email" />;
    case "tel":
      return <TextWidget {...props} type="tel" />;
    case "number":
      return <NumberWidget {...props} />;
    case "select":
      return <SelectWidget {...props} />;
    case "boolean":
      return <BooleanWidget {...props} />;
    case "image":
      return <ImageWidget {...props} />;
    case "list":
      return <ListWidget {...props} />;
    case "group":
      return <GroupWidget {...props} />;
    default:
      return <TextWidget {...props} type="text" />;
  }
}

/** Every field of an object schema, in declaration order. */
export function SchemaFields({ schema, prefix }: { schema: z.ZodType; prefix?: string }) {
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(objectShape(schema)).map(([key, field]) => {
        const name = prefix ? `${prefix}.${key}` : key;
        return <FieldRenderer key={name} name={name} schema={field} />;
      })}
    </div>
  );
}
