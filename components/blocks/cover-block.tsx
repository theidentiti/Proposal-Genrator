import { EditableText } from "./editable-text";
import type { BlockRendererProps } from "./types";

export function CoverBlock({ block, editable, onChange }: BlockRendererProps<"cover">) {
  const { settings } = block;
  const backgroundStyle =
    settings.background.type === "color"
      ? { backgroundColor: settings.background.value }
      : { backgroundImage: `url(${settings.background.url})`, backgroundSize: "cover", backgroundPosition: "center" };

  return (
    <div
      className="flex min-h-[320px] flex-col items-center justify-center gap-4 px-4 sm:px-8 py-16 text-center text-white"
      style={backgroundStyle}
    >
      {settings.clientLogoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={settings.clientLogoUrl} alt="Client logo" className="h-10 object-contain" />
      )}
      <EditableText
        as="h1"
        editable={editable}
        value={settings.headline}
        placeholder="Add a headline…"
        multiline={false}
        className="max-w-2xl text-4xl font-semibold tracking-tight"
        onChange={(headline) => onChange?.({ ...settings, headline })}
      />
      <EditableText
        as="p"
        editable={editable}
        value={settings.subhead ?? ""}
        placeholder="Add a subhead…"
        multiline={false}
        className="max-w-xl text-lg text-white/80"
        onChange={(subhead) => onChange?.({ ...settings, subhead })}
      />
    </div>
  );
}
