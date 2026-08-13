import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"image">;
  onChange: (settings: BlockOfType<"image">["settings"]) => void;
}

export function ImageSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="image-url">Image URL</Label>
        <Input
          id="image-url"
          value={settings.url}
          placeholder="https://…"
          onChange={(e) => onChange({ ...settings, url: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="image-alt">Alt text</Label>
        <Input
          id="image-alt"
          value={settings.alt}
          placeholder="Describe the image"
          onChange={(e) => onChange({ ...settings, alt: e.target.value })}
        />
      </div>
    </div>
  );
}
