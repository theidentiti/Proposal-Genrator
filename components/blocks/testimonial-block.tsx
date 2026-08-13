import { EditableText } from "./editable-text";
import type { BlockRendererProps } from "./types";

export function TestimonialBlock({
  block,
  editable,
  onChange,
}: BlockRendererProps<"testimonial">) {
  const { settings } = block;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10 text-center">
      <div className="flex items-center justify-center gap-3">
        {settings.authorAvatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.authorAvatarUrl}
            alt={settings.authorName}
            className="h-12 w-12 rounded-full object-cover"
          />
        )}
        {settings.companyLogoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={settings.companyLogoUrl} alt="" className="h-8 object-contain" />
        )}
      </div>
      <EditableText
        as="p"
        editable={editable}
        value={settings.quote}
        placeholder="Add a testimonial…"
        className="mt-4 text-xl font-medium italic"
        onChange={(quote) => onChange?.({ ...settings, quote })}
      />
      <EditableText
        as="p"
        editable={editable}
        value={settings.authorName}
        placeholder="Author name"
        multiline={false}
        className="mt-4 text-sm font-semibold"
        onChange={(authorName) => onChange?.({ ...settings, authorName })}
      />
      <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
        <EditableText
          as="span"
          editable={editable}
          value={settings.authorTitle ?? ""}
          placeholder="Title"
          multiline={false}
          onChange={(authorTitle) => onChange?.({ ...settings, authorTitle })}
        />
        {(editable || (settings.authorTitle && settings.companyName)) && <span>,</span>}
        <EditableText
          as="span"
          editable={editable}
          value={settings.companyName ?? ""}
          placeholder="Company"
          multiline={false}
          onChange={(companyName) => onChange?.({ ...settings, companyName })}
        />
      </div>
    </div>
  );
}
