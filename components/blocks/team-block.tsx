import { Plus, Trash2 } from "lucide-react";
import { EditableText } from "./editable-text";
import { Button } from "@/components/ui/button";
import type { BlockRendererProps } from "./types";

export function TeamBlock({ block, editable, onChange }: BlockRendererProps<"team">) {
  const { settings } = block;

  function updateMember(id: string, patch: Partial<(typeof settings.members)[number]>) {
    onChange?.({
      ...settings,
      members: settings.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  }

  function removeMember(id: string) {
    onChange?.({ ...settings, members: settings.members.filter((m) => m.id !== id) });
  }

  function addMember() {
    onChange?.({
      ...settings,
      members: [...settings.members, { id: crypto.randomUUID(), name: "New team member" }],
    });
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-8 py-10">
      <EditableText
        as="h2"
        editable={editable}
        value={settings.heading ?? ""}
        placeholder="Meet the team"
        multiline={false}
        className="mb-6 text-center text-2xl font-semibold"
        onChange={(heading) => onChange?.({ ...settings, heading })}
      />
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        {settings.members.map((member) => (
          <div key={member.id} className="relative text-center">
            {editable && (
              <button
                type="button"
                onClick={() => removeMember(member.id)}
                aria-label={`Remove ${member.name}`}
                className="absolute -top-1 -right-1 rounded-full bg-background p-1 text-muted-foreground shadow hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
            {member.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.photoUrl}
                alt={member.name}
                className="mx-auto h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="mx-auto h-20 w-20 rounded-full bg-muted" />
            )}
            <EditableText
              as="p"
              editable={editable}
              value={member.name}
              multiline={false}
              className="mt-2 text-sm font-medium"
              onChange={(name) => updateMember(member.id, { name })}
            />
            <EditableText
              as="p"
              editable={editable}
              value={member.role ?? ""}
              placeholder="Role"
              multiline={false}
              className="text-xs text-muted-foreground"
              onChange={(role) => updateMember(member.id, { role })}
            />
          </div>
        ))}
      </div>
      {editable && (
        <div className="mt-4 text-center">
          <Button type="button" variant="ghost" size="sm" onClick={addMember}>
            <Plus className="h-3.5 w-3.5" /> Add team member
          </Button>
        </div>
      )}
    </div>
  );
}
