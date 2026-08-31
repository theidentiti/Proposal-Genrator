import { createClient } from "@/lib/supabase/server";
import { getTemplates } from "../queries";
import { TemplateCard } from "./template-card";

export const metadata = { title: "Templates | Proposal Generator" };

export default async function TemplatesPage() {
  const supabase = await createClient();
  const templates = await getTemplates(supabase);

  const systemTemplates = templates.filter((t) => t.is_system);
  const ownTemplates = templates.filter((t) => !t.is_system);

  return (
    <div className="space-y-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
        <p className="text-sm text-muted-foreground">
          Start a new proposal from a ready-made template, or save one of your own proposals as a
          template from its editor to reuse later.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-base font-semibold">Starter templates</h2>
        {systemTemplates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No starter templates available yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {systemTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold">Your templates</h2>
        {ownTemplates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="font-medium">No saved templates yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Open any proposal in the editor and use &ldquo;Save as template&rdquo; to reuse its
              structure later.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ownTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} deletable />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
