"use client";

import type { Editor } from "@tiptap/react";
import type { ReactNode } from "react";

type ToolbarState = {
  bold: boolean;
  italic: boolean;
  h2: boolean;
  h3: boolean;
  bulletList: boolean;
  orderedList: boolean;
  blockquote: boolean;
  link: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i;

function promptForLink(editor: Editor) {
  const previous = (editor.getAttributes("link").href as string | undefined) ?? "";
  const href = window.prompt("Link address (a site path like /contact, or https://…)", previous);
  if (href === null) return;
  if (href.trim() === "") {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  if (!SAFE_LINK.test(href.trim())) {
    window.alert("Use a site path starting with /, or a full https://, mailto: or tel: link.");
    return;
  }
  editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
}

export function RichTextToolbar({ editor, state }: { editor: Editor; state: ToolbarState }) {
  const run = (fn: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) =>
    fn(editor.chain().focus()).run();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="border-border bg-surface-muted/50 flex flex-wrap gap-0.5 border-b p-1"
    >
      <Tool label="Bold" active={state.bold} onClick={() => run((c) => c.toggleBold())}>
        <strong>B</strong>
      </Tool>
      <Tool label="Italic" active={state.italic} onClick={() => run((c) => c.toggleItalic())}>
        <em>I</em>
      </Tool>
      <Separator />
      <Tool
        label="Heading 2"
        active={state.h2}
        onClick={() => run((c) => c.toggleHeading({ level: 2 }))}
      >
        H2
      </Tool>
      <Tool
        label="Heading 3"
        active={state.h3}
        onClick={() => run((c) => c.toggleHeading({ level: 3 }))}
      >
        H3
      </Tool>
      <Separator />
      <Tool
        label="Bulleted list"
        active={state.bulletList}
        onClick={() => run((c) => c.toggleBulletList())}
      >
        • List
      </Tool>
      <Tool
        label="Numbered list"
        active={state.orderedList}
        onClick={() => run((c) => c.toggleOrderedList())}
      >
        1. List
      </Tool>
      <Tool
        label="Quote"
        active={state.blockquote}
        onClick={() => run((c) => c.toggleBlockquote())}
      >
        “ ”
      </Tool>
      <Tool label="Link" active={state.link} onClick={() => promptForLink(editor)}>
        Link
      </Tool>
      <Separator />
      <Tool label="Undo" disabled={!state.canUndo} onClick={() => run((c) => c.undo())}>
        ↶
      </Tool>
      <Tool label="Redo" disabled={!state.canRedo} onClick={() => run((c) => c.redo())}>
        ↷
      </Tool>
    </div>
  );
}

function Tool({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-8 min-w-8 rounded px-2 text-xs disabled:opacity-40 ${
        active
          ? "bg-surface text-foreground shadow-xs"
          : "text-muted hover:bg-surface hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Separator() {
  return <span aria-hidden className="bg-border mx-1 w-px self-stretch" />;
}
