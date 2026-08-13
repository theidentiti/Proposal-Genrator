import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"cover">;
  onChange: (settings: BlockOfType<"cover">["settings"]) => void;
}

export function CoverSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Background</Label>
        <Select
          value={settings.background.type}
          onValueChange={(type) =>
            onChange({
              ...settings,
              background:
                type === "color"
                  ? { type: "color", value: "#111827" }
                  : { type: "image", url: "" },
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="color">Solid color</SelectItem>
            <SelectItem value="image">Image</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {settings.background.type === "color" ? (
        <div className="space-y-2">
          <Label htmlFor="cover-bg-color">Color</Label>
          <div className="flex items-center gap-2">
            <input
              id="cover-bg-color"
              type="color"
              value={settings.background.value}
              onChange={(e) =>
                onChange({
                  ...settings,
                  background: { type: "color", value: e.target.value },
                })
              }
              className="h-8 w-10 rounded border"
            />
            <Input
              value={settings.background.value}
              onChange={(e) =>
                onChange({
                  ...settings,
                  background: { type: "color", value: e.target.value },
                })
              }
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="cover-bg-url">Background image URL</Label>
          <Input
            id="cover-bg-url"
            value={settings.background.url}
            placeholder="https://…"
            onChange={(e) =>
              onChange({
                ...settings,
                background: { type: "image", url: e.target.value },
              })
            }
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="cover-logo">Client logo URL</Label>
        <Input
          id="cover-logo"
          value={settings.clientLogoUrl ?? ""}
          placeholder="https://…"
          onChange={(e) => onChange({ ...settings, clientLogoUrl: e.target.value || undefined })}
        />
      </div>
    </div>
  );
}
