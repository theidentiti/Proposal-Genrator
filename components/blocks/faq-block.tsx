import { Plus, Trash2 } from "lucide-react";
import { EditableText } from "./editable-text";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { BlockRendererProps } from "./types";

export function FaqBlock({ block, editable, onChange }: BlockRendererProps<"faq">) {
  const { settings } = block;

  function updateItem(id: string, patch: Partial<(typeof settings.items)[number]>) {
    onChange?.({
      ...settings,
      items: settings.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });
  }

  function removeItem(id: string) {
    onChange?.({ ...settings, items: settings.items.filter((i) => i.id !== id) });
  }

  function addItem() {
    onChange?.({
      ...settings,
      items: [
        ...settings.items,
        { id: crypto.randomUUID(), question: "New question", answer: "Answer…" },
      ],
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-8 py-10">
      <EditableText
        as="h2"
        editable={editable}
        value={settings.heading ?? ""}
        placeholder="Frequently asked questions"
        multiline={false}
        className="mb-6 text-2xl font-semibold"
        onChange={(heading) => onChange?.({ ...settings, heading })}
      />
      {editable ? (
        <div className="space-y-4">
          {settings.items.map((item) => (
            <div key={item.id} className="relative rounded-md border p-4">
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.question}`}
                className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <EditableText
                as="p"
                editable
                value={item.question}
                multiline={false}
                className="pr-6 font-medium"
                onChange={(question) => updateItem(item.id, { question })}
              />
              <EditableText
                as="p"
                editable
                value={item.answer}
                className="mt-1 text-sm text-muted-foreground"
                onChange={(answer) => updateItem(item.id, { answer })}
              />
            </div>
          ))}
          <Button type="button" variant="ghost" size="sm" onClick={addItem}>
            <Plus className="h-3.5 w-3.5" /> Add question
          </Button>
        </div>
      ) : (
        <Accordion>
          {settings.items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
