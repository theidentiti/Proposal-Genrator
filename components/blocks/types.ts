import type { BlockOfType, BlockType } from "@/lib/blocks/block";

/**
 * Shared prop contract for every block renderer. These components are
 * used both by the editor canvas (editable=true) and, from Prompt 6
 * onward, the public page (editable=false) -- this file is the single
 * source of truth for how a block looks in either place.
 */
export interface BlockRendererProps<Type extends BlockType> {
  block: BlockOfType<Type>;
  editable: boolean;
  onChange: (settings: BlockOfType<Type>["settings"]) => void;
  /** Proposal-level brand color, threaded through for accents. Deeper use
   * of this (full brand-driven theming) is Prompt 7's job -- kept minimal
   * here. */
  brandColor?: string | null;
}
