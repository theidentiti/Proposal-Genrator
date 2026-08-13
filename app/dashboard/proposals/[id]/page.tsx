import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "../../components/status-badge";
import { Button } from "@/components/ui/button";

// Placeholder stub so the dashboard's "New proposal" and "Open in editor"
// actions have somewhere real to land. The actual block-based editor is
// built in a later session (Prompt 5) -- this just confirms RLS-scoped
// fetch-by-id works and shows the row exists.
export default async function ProposalEditorStubPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: proposal, error } = await supabase
    .from("proposals")
    .select("id, title, status, client_name")
    .eq("id", id)
    .single();

  if (error || !proposal) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/dashboard">&larr; Back to dashboard</Link>}
      />
      <div className="rounded-lg border bg-background p-6 space-y-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold">{proposal.title}</h1>
          <StatusBadge status={proposal.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          Client: {proposal.client_name ?? "Not set yet"}
        </p>
        <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
          The block-based editor for this proposal arrives in a later build session. For now this
          confirms the proposal exists and belongs to you.
        </p>
      </div>
    </div>
  );
}
