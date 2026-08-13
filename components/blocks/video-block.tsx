import { EditableText } from "./editable-text";
import { toEmbedUrl } from "./video-embed-url";
import type { BlockRendererProps } from "./types";

export function VideoBlock({ block, editable, onChange }: BlockRendererProps<"video">) {
  const { settings } = block;

  if (!settings.url) {
    if (!editable) return null;
    return (
      <div className="mx-auto flex max-w-2xl items-center justify-center border border-dashed py-16 text-sm text-muted-foreground">
        Add a video URL (YouTube or Vimeo) in the settings panel.
      </div>
    );
  }

  const embedUrl = toEmbedUrl(settings.url);

  return (
    <figure className="mx-auto max-w-2xl px-4 sm:px-8 py-4">
      {embedUrl ? (
        <div className="aspect-video w-full overflow-hidden rounded-md">
          <iframe
            src={embedUrl}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <a
          href={settings.url}
          target="_blank"
          rel="noreferrer"
          className="block truncate rounded-md border p-4 text-sm text-primary underline"
        >
          {settings.url}
        </a>
      )}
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
