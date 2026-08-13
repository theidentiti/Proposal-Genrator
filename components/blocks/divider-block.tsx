import type { BlockRendererProps } from "./types";

export function DividerBlock({ block }: BlockRendererProps<"divider">) {
  const { settings } = block;

  if (settings.style === "space") {
    return <div className="h-12" aria-hidden />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-6">
      <hr className="border-border" />
    </div>
  );
}
