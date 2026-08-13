import { EditableText } from "./editable-text";
import type { BlockRendererProps } from "./types";

export function QuoteBlock({ block, editable, onChange }: BlockRendererProps<"quote">) {
  const { settings } = block;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10 text-center">
      <EditableText
        as="p"
        editable={editable}
        value={settings.text}
        placeholder="Add a quote…"
        className="text-2xl font-medium italic"
        onChange={(text) => onChange?.({ ...settings, text })}
      />
      <EditableText
        as="p"
        editable={editable}
        value={settings.attribution ?? ""}
        placeholder="Add an attribution…"
        multiline={false}
        className="mt-4 text-sm text-muted-foreground"
        onChange={(attribution) => onChange?.({ ...settings, attribution })}
      />
    </div>
  );
}
