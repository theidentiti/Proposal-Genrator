import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"divider">;
  onChange: (settings: BlockOfType<"divider">["settings"]) => void;
}

export function DividerSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-2">
      <Label>Style</Label>
      <Select
        value={settings.style}
        onValueChange={(style: "line" | "space" | null) => style && onChange({ ...settings, style })}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="line">Line</SelectItem>
          <SelectItem value="space">Blank space</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
