import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BlockOfType } from "@/lib/blocks/block";

interface Props {
  block: BlockOfType<"team">;
  onChange: (settings: BlockOfType<"team">["settings"]) => void;
}

// Photo URLs live here rather than inline on canvas -- pasting a URL
// isn't "text content" in the same sense as a name or bio, and putting N
// URL fields inline per member would clutter the canvas. Add/remove
// members happens on canvas instead, since that's a canvas layout action.
export function TeamSettings({ block, onChange }: Props) {
  const { settings } = block;

  function updatePhoto(id: string, photoUrl: string) {
    onChange({
      ...settings,
      members: settings.members.map((m) => (m.id === id ? { ...m, photoUrl: photoUrl || undefined } : m)),
    });
  }

  if (settings.members.length === 0) {
    return <p className="text-sm text-muted-foreground">Add a team member on the canvas first.</p>;
  }

  return (
    <div className="space-y-4">
      {settings.members.map((member) => (
        <div key={member.id} className="space-y-2">
          <Label htmlFor={`photo-${member.id}`}>{member.name || "Untitled"} photo URL</Label>
          <Input
            id={`photo-${member.id}`}
            value={member.photoUrl ?? ""}
            placeholder="https://…"
            onChange={(e) => updatePhoto(member.id, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}
