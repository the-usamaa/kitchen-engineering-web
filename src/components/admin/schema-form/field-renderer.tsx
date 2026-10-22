"use client";

import type { z } from "zod";

import { metaOf, objectShape, unwrap, widgetOf } from "@/lib/forms/introspect";
import { BlocksWidget } from "./blocks-widget";
import { GroupWidget } from "./group-widget";
import { ImageWidget } from "./image-widget";
import { ListWidget } from "./list-widget";
import { RelationWidget } from "./relation-widget";
import { RichTextWidget } from "./rich-text-widget";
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
    case "rich_text":
      return <RichTextWidget {...props} />;
    case "url":
      return <TextWidget {...props} type="url" />;
    case "email":
      return <TextWidget {...props} type="email" />;
    case "tel":
      return <TextWidget {...props} type="tel" />;
    case "date":
      return <TextWidget {...props} type="date" />;
    case "number":
      return <NumberWidget {...props} />;
    case "select":
      return <SelectWidget {...props} />;
    case "boolean":
      return <BooleanWidget {...props} />;
    case "image":
      return <ImageWidget {...props} />;
    case "document":
      return <ImageWidget {...props} mediaType="document" />;
    case "relation":
      return <RelationWidget {...props} />;
    case "list":
      return <ListWidget {...props} />;
    case "blocks":
      return <BlocksWidget {...props} />;
    case "group":
      return <GroupWidget {...props} />;
    default:
      return <TextWidget {...props} type="text" />;
  }
}

/** Every field of an object schema, in declaration order (minus `omit`). */
export function SchemaFields({
  schema,
  prefix,
  omit = [],
}: {
  schema: z.ZodType;
  prefix?: string;
  omit?: readonly string[];
}) {
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(objectShape(schema))
        .filter(([key]) => !omit.includes(key))
        .map(([key, field]) => {
          const name = prefix ? `${prefix}.${key}` : key;
          return <FieldRenderer key={name} name={name} schema={field} />;
        })}
    </div>
  );
}
