"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditableRichTextProps {
  html: string;
  onChange?: (html: string) => void;
  editable: boolean;
  className?: string;
  placeholder?: string;
}

// Uses the browser's execCommand for bold/italic/bulleted-list. That API
// is formally deprecated, but every current browser still implements
// this handful of commands, and using it here avoids committing to a
// full WYSIWYG library (TipTap/ProseMirror/etc) before Prompt 5 needs to
// -- the block schema (Prompt 4) deliberately left richtext stored as
// plain HTML so that choice could be deferred. Worth replacing if richer
// formatting is ever needed.
export function EditableRichText({
  html,
  onChange,
  editable,
  className,
  placeholder = "",
}: EditableRichTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isFocused = useRef(false);
  const [showToolbar, setShowToolbar] = useState(false);

  useEffect(() => {
    if (!ref.current || isFocused.current) return;
    if (ref.current.innerHTML !== html) {
      ref.current.innerHTML = html;
    }
  }, [html]);

  function commit() {
    if (ref.current) onChange?.(ref.current.innerHTML);
  }

  function format(command: "bold" | "italic" | "insertUnorderedList") {
    document.execCommand(command);
    ref.current?.focus();
    commit();
  }

  const listStyles = "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5";

  if (!editable) {
    if (!html) return null;
    return (
      <div
        className={cn("max-w-none", listStyles, className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div className="relative">
      {showToolbar && (
        <div className="absolute -top-10 left-0 z-10 flex gap-0.5 rounded-md border bg-popover p-1 shadow-sm">
          <button
            type="button"
            className="rounded p-1 hover:bg-muted"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => format("bold")}
            aria-label="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="rounded p-1 hover:bg-muted"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => format("italic")}
            aria-label="Italic"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="rounded p-1 hover:bg-muted"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => format("insertUnorderedList")}
            aria-label="Bulleted list"
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        className={cn(
          "max-w-none rounded-sm outline-none empty:before:text-muted-foreground/60 empty:before:content-[attr(data-placeholder)] focus-visible:ring-2 focus-visible:ring-primary/40",
          listStyles,
          className,
        )}
        onFocus={() => {
          isFocused.current = true;
          setShowToolbar(true);
        }}
        onBlur={() => {
          isFocused.current = false;
          setShowToolbar(false);
          commit();
        }}
        onInput={commit}
      />
    </div>
  );
}
