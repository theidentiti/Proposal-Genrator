"use client";

import { Copy, GripVertical, Trash2 } from "lucide-react";

interface BlockToolbarProps {
  onDuplicate: () => void;
  onDelete: () => void;
  /** Merged useSortable() attributes + listeners, spread onto the drag
   * handle button. Left loosely typed since dnd-kit's own types don't
   * expect the two to be merged into one object. */
  dragHandleProps?: Record<string, unknown>;
}

export function BlockToolbar({ onDuplicate, onDelete, dragHandleProps }: BlockToolbarProps) {
  return (
    <div className="absolute top-2 right-2 z-10 flex items-center gap-0.5 rounded-md border bg-background p-0.5 opacity-0 shadow-sm transition-opacity group-hover/block:opacity-100">
      <button
        type="button"
        {...dragHandleProps}
        className="cursor-grab rounded p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDuplicate}
        className="rounded p-1.5 text-muted-foreground hover:bg-muted"
        aria-label="Duplicate block"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        aria-label="Delete block"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
