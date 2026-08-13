import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"video">;
  onChange: (settings: BlockOfType<"video">["settings"]) => void;
}

export function VideoSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-2">
      <Label htmlFor="video-url">Video URL</Label>
      <Input
        id="video-url"
        value={settings.url}
        placeholder="https://youtube.com/watch?v=… or https://vimeo.com/…"
        onChange={(e) => onChange({ ...settings, url: e.target.value })}
      />
      <p className="text-xs text-muted-foreground">
        YouTube and Vimeo links embed automatically. Other links show as a plain link.
      </p>
    </div>
  );
}
