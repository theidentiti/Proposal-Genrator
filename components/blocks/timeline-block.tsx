import { Plus, Trash2 } from "lucide-react";
import { EditableText } from "./editable-text";
import { Button } from "@/components/ui/button";
import type { BlockRendererProps } from "./types";

export function TimelineBlock({ block, editable, onChange }: BlockRendererProps<"timeline">) {
  const { settings } = block;

  function updateMilestone(id: string, patch: Partial<(typeof settings.milestones)[number]>) {
    onChange?.({
      ...settings,
      milestones: settings.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  }

  function removeMilestone(id: string) {
    onChange?.({ ...settings, milestones: settings.milestones.filter((m) => m.id !== id) });
  }

  function addMilestone() {
    onChange?.({
      ...settings,
      milestones: [...settings.milestones, { id: crypto.randomUUID(), label: "New milestone" }],
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10">
      <EditableText
        as="h2"
        editable={editable}
        value={settings.heading ?? ""}
        placeholder="Timeline"
        multiline={false}
        className="mb-6 text-2xl font-semibold"
        onChange={(heading) => onChange?.({ ...settings, heading })}
      />
      <ol className="space-y-6 border-l pl-6">
        {settings.milestones.map((milestone) => (
          <li key={milestone.id} className="relative">
            <span className="absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
            {editable && (
              <button
                type="button"
                onClick={() => removeMilestone(milestone.id)}
                aria-label={`Remove ${milestone.label}`}
                className="absolute -right-1 top-0 rounded p-1 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <EditableText
              as="span"
              editable={editable}
              value={milestone.date ?? ""}
              placeholder="Date or phase"
              multiline={false}
              className="block text-xs font-medium text-muted-foreground"
              onChange={(date) => updateMilestone(milestone.id, { date })}
            />
            <EditableText
              as="p"
              editable={editable}
              value={milestone.label}
              multiline={false}
              className="font-medium"
              onChange={(label) => updateMilestone(milestone.id, { label })}
            />
            <EditableText
              as="p"
              editable={editable}
              value={milestone.description ?? ""}
              placeholder="Description…"
              multiline={false}
              className="text-sm text-muted-foreground"
              onChange={(description) => updateMilestone(milestone.id, { description })}
            />
          </li>
        ))}
      </ol>
      {editable && (
        <Button type="button" variant="ghost" size="sm" className="mt-4" onClick={addMilestone}>
          <Plus className="h-3.5 w-3.5" /> Add milestone
        </Button>
      )}
    </div>
  );
}
