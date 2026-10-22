"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId } from "react";
import { useController } from "react-hook-form";

import type { WidgetProps } from "./field-renderer";
import { RichTextToolbar } from "./rich-text-toolbar";
import { useFieldError } from "./widgets";

/** Same tag set the server sanitizer allows (src/lib/content/sanitize.ts). */
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    underline: false,
    link: {
      openOnClick: false,
      autolink: true,
      protocols: ["mailto", "tel"],
      HTMLAttributes: { target: null, rel: null },
    },
  }),
];

const EMPTY = "<p></p>";

export function RichTextWidget({ name, label, help, hideLabel }: WidgetProps) {
  const labelId = useId();
  const { field } = useController({ name });
  const value = typeof field.value === "string" ? field.value : "";
  const error = useFieldError(name);
  const { onChange, onBlur } = field;

  const editor = useEditor({
    extensions,
    content: value,
    // Server render would mismatch the editor's DOM; it mounts on the client only.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-labelledby": labelId,
        "aria-multiline": "true",
        role: "textbox",
        class:
          "min-h-36 px-3 py-2 text-sm focus:outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.getHTML();
      onChange(html === EMPTY ? "" : html);
    },
    onBlur: () => onBlur(),
  });

  // Form reset/discard changes the value from outside; mirror it into the editor.
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current && !(value === "" && current === EMPTY)) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className={hideLabel ? "sr-only" : "text-sm font-medium"}>
        {label}
      </span>
      <div
        className={`bg-surface focus-within:outline-focus overflow-hidden rounded-md border focus-within:outline-2 focus-within:outline-offset-1 ${error ? "border-danger" : "border-border"}`}
      >
        {editor ? (
          <ToolbarWithState editor={editor} />
        ) : (
          <div className="border-border h-10 border-b" />
        )}
        <EditorContent editor={editor} />
      </div>
      {help && <p className="text-muted text-xs">{help}</p>}
      {error && <p className="text-danger text-xs">{error}</p>}
    </div>
  );
}

function ToolbarWithState({ editor }: { editor: Editor }) {
  // v3 does not re-render on every transaction; subscribe only to what the toolbar shows.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      blockquote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  return <RichTextToolbar editor={editor} state={state} />;
}
