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
  // Optional, not just unused-when-read-only: the public page (Prompt 6)
  // renders these components from a Server Component with no handler to
  // give them at all. React Server Components reject passing a plain
  // function as a prop across the server/client boundary -- even one
  // that's never called -- so callers in read-only contexts must omit
  // this prop entirely, not pass a no-op closure.
  onChange?: (settings: BlockOfType<Type>["settings"]) => void;
  /** Proposal-level brand color, threaded through for accents. Deeper use
   * of this (full brand-driven theming) is Prompt 7's job -- kept minimal
   * here. */
  brandColor?: string | null;
}
