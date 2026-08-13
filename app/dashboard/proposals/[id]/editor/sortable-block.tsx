"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { BlockToolbar } from "./block-toolbar";
import type { Block } from "@/lib/blocks/block";

interface SortableBlockProps {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onChange: (settings: Block["settings"]) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  brandColor?: string | null;
  currency: string;
  totalAmountMinor: number;
}

export function SortableBlock({
  block,
  selected,
  onSelect,
  onChange,
  onDuplicate,
  onDelete,
  brandColor,
  currency,
  totalAmountMinor,
}: SortableBlockProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group/block relative ${isDragging ? "z-20 opacity-70" : ""} ${
        selected ? "ring-2 ring-primary/60" : "hover:ring-1 hover:ring-primary/30"
      }`}
      onClick={onSelect}
    >
      <BlockToolbar onDuplicate={onDuplicate} onDelete={onDelete} dragHandleProps={{ ...attributes, ...listeners }} />
      <BlockRenderer
        block={block}
        editable
        onChange={onChange}
        brandColor={brandColor}
        currency={currency}
        totalAmountMinor={totalAmountMinor}
      />
    </div>
  );
}
