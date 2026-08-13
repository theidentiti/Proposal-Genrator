import { EditableText } from "./editable-text";
import type { BlockRendererProps } from "./types";

export function ImageBlock({ block, editable, onChange }: BlockRendererProps<"image">) {
  const { settings } = block;

  if (!settings.url) {
    if (!editable) return null;
    return (
      <div className="mx-auto flex max-w-2xl items-center justify-center border border-dashed py-16 text-sm text-muted-foreground">
        Add an image URL in the settings panel.
      </div>
    );
  }

  return (
    <figure className="mx-auto max-w-2xl px-4 sm:px-8 py-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={settings.url} alt={settings.alt} className="w-full rounded-md object-cover" />
      <EditableText
        as="p"
        editable={editable}
        value={settings.caption ?? ""}
        placeholder="Add a caption…"
        multiline={false}
        className="mt-2 text-center text-sm text-muted-foreground"
        onChange={(caption) => onChange?.({ ...settings, caption })}
      />
    </figure>
  );
}
