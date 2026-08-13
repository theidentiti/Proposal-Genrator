"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface EditableTextProps {
  value: string;
  onChange?: (value: string) => void;
  editable: boolean;
  as?: "div" | "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  placeholder?: string;
  /** When false, Enter blurs the field instead of inserting a newline --
   * for single-line fields like headlines and names. */
  multiline?: boolean;
}

/**
 * Plain-text inline editing (contentEditable, no rich formatting) used
 * directly on the canvas by every block that has simple text fields
 * (headings, names, questions, etc). See EditableRichText for the one
 * field (the richtext block's body) that supports formatting.
 *
 * The DOM's textContent is only re-synced from `value` when the element
 * isn't focused, so external updates (autosave round-trips, prop
 * changes) never clobber an in-progress edit or reset cursor position.
 */
export function EditableText({
  value,
  onChange,
  editable,
  as = "div",
  className,
  placeholder = "",
  multiline = true,
}: EditableTextProps) {
  const ref = useRef<HTMLElement>(null);
  const isFocused = useRef(false);
  const Tag = as;

  useEffect(() => {
    if (!ref.current || isFocused.current) return;
    if (ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value]);

  if (!editable) {
    if (!value) return null;
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      ref={ref as never}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={cn(
        "rounded-sm outline-none empty:before:text-muted-foreground/60 empty:before:content-[attr(data-placeholder)] focus-visible:ring-2 focus-visible:ring-primary/40",
        className,
      )}
      onFocus={() => {
        isFocused.current = true;
      }}
      onBlur={() => {
        isFocused.current = false;
        if (ref.current && ref.current.textContent !== value) {
          onChange?.(ref.current.textContent ?? "");
        }
      }}
      onInput={() => {
        if (ref.current) onChange?.(ref.current.textContent ?? "");
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
      }}
    />
  );
}
