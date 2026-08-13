"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ALL_BLOCK_TYPES, BLOCK_TYPE_LABELS } from "@/lib/blocks/create-block";
import type { BlockType } from "@/lib/blocks/block";

export function InsertBlockMenu({ onInsert }: { onInsert: (type: BlockType) => void }) {
  return (
    <div className="group/insert relative flex h-3 items-center justify-center">
      <div className="absolute inset-x-8 h-px bg-border opacity-0 transition-opacity group-hover/insert:opacity-100" />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="relative z-10 rounded-full bg-background opacity-0 shadow-sm transition-opacity group-hover/insert:opacity-100"
              aria-label="Insert block"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          }
        />
        <DropdownMenuContent align="center">
          {ALL_BLOCK_TYPES.map((type) => (
            <DropdownMenuItem key={type} onSelect={() => onInsert(type)}>
              {BLOCK_TYPE_LABELS[type]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
