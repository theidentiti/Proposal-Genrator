"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableBlock } from "./sortable-block";
import { InsertBlockMenu } from "./insert-block-menu";
import { createBlock } from "@/lib/blocks/create-block";
import type { Block, BlockType } from "@/lib/blocks/block";

interface EditorCanvasProps {
  blocks: Block[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onBlocksChange: (blocks: Block[]) => void;
  brandColor?: string | null;
  currency: string;
  totalAmountMinor: number;
}

export function EditorCanvas({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onBlocksChange,
  brandColor,
  currency,
  totalAmountMinor,
}: EditorCanvasProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onBlocksChange(arrayMove(blocks, oldIndex, newIndex));
  }

  function insertAt(index: number, type: BlockType) {
    const block = createBlock(type);
    const next = [...blocks];
    next.splice(index, 0, block);
    onBlocksChange(next);
    onSelectBlock(block.id);
  }

  function updateBlock(id: string, settings: Block["settings"]) {
    onBlocksChange(blocks.map((b) => (b.id === id ? ({ ...b, settings } as Block) : b)));
  }

  function duplicateBlock(id: string) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index === -1) return;
    const copy: Block = { ...blocks[index], id: crypto.randomUUID() };
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    onBlocksChange(next);
    onSelectBlock(copy.id);
  }

  function deleteBlock(id: string) {
    onBlocksChange(blocks.filter((b) => b.id !== id));
    if (selectedBlockId === id) onSelectBlock("");
  }

  return (
    <div className="mx-auto max-w-3xl py-6">
      <InsertBlockMenu onInsert={(type) => insertAt(0, type)} />
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map((block, index) => (
            <div key={block.id}>
              <SortableBlock
                block={block}
                selected={block.id === selectedBlockId}
                onSelect={() => onSelectBlock(block.id)}
                onChange={(settings) => updateBlock(block.id, settings)}
                onDuplicate={() => duplicateBlock(block.id)}
                onDelete={() => deleteBlock(block.id)}
                brandColor={brandColor}
                currency={currency}
                totalAmountMinor={totalAmountMinor}
              />
              <InsertBlockMenu onInsert={(type) => insertAt(index + 1, type)} />
            </div>
          ))}
        </SortableContext>
      </DndContext>
      {blocks.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          This proposal is empty. Use the + button above to add your first block.
        </p>
      )}
    </div>
  );
}
