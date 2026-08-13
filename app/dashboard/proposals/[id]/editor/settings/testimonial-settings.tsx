import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"testimonial">;
  onChange: (settings: BlockOfType<"testimonial">["settings"]) => void;
}

export function TestimonialSettings({ block, onChange }: Props) {
  const { settings } = block;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="testimonial-avatar">Author avatar URL</Label>
        <Input
          id="testimonial-avatar"
          value={settings.authorAvatarUrl ?? ""}
          placeholder="https://…"
          onChange={(e) =>
            onChange({ ...settings, authorAvatarUrl: e.target.value || undefined })
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="testimonial-logo">Company logo URL</Label>
        <Input
          id="testimonial-logo"
          value={settings.companyLogoUrl ?? ""}
          placeholder="https://…"
          onChange={(e) =>
            onChange({ ...settings, companyLogoUrl: e.target.value || undefined })
          }
        />
      </div>
    </div>
  );
}
