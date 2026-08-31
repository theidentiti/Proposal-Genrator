import { createClient } from "@/lib/supabase/server";
import { getProposals } from "../queries";
import { SearchFilterBar } from "../components/search-filter-bar";
import { ProposalList } from "../components/proposal-list";
import { EmptyState } from "../components/empty-state";
import { NewProposalButton } from "../components/new-proposal-button";
import type { ProposalStatus } from "@/types/supabase";

export const metadata = { title: "Proposals | Proposal Generator" };

const VALID_STATUSES: ProposalStatus[] = [
  "draft",
  "sent",
  "viewed",
  "signed",
  "paid",
  "expired",
  "declined",
  "archived",
];

function parseStatus(value: string | undefined): ProposalStatus | undefined {
  return VALID_STATUSES.includes(value as ProposalStatus) ? (value as ProposalStatus) : undefined;
}

export default async function ProposalsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = parseStatus(params.status);

  const supabase = await createClient();
  const proposals = await getProposals(supabase, { q: q || undefined, status });

  const hasFilters = Boolean(q || status);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Proposals</h1>
        <NewProposalButton />
      </div>

      <div className="overflow-hidden rounded-xl border bg-card ring-1 ring-foreground/10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4">
          <h2 className="text-base font-semibold">All proposals</h2>
          <SearchFilterBar initialQuery={q} initialStatus={status ?? "all"} />
        </div>

        {proposals.length === 0 ? (
          <EmptyState hasFilters={hasFilters} />
        ) : (
          <ProposalList proposals={proposals} />
        )}
      </div>
    </div>
  );
}
