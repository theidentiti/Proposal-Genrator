import { EditableRichText } from "./editable-rich-text";
import type { BlockRendererProps } from "./types";

export function RichTextBlock({ block, editable, onChange }: BlockRendererProps<"richtext">) {
  const { settings } = block;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10">
      <EditableRichText
        editable={editable}
        html={settings.html}
        placeholder="Start writing…"
        onChange={(html) => onChange?.({ html })}
      />
    </div>
  );
}
