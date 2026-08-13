import { createClient } from "@/lib/supabase/server";
import { getDashboardStats, getProposals } from "./queries";
import { StatsStrip } from "./components/stats-strip";
import { SearchFilterBar } from "./components/search-filter-bar";
import { ProposalList } from "./components/proposal-list";
import { EmptyState } from "./components/empty-state";
import { NewProposalButton } from "./components/new-proposal-button";
import type { ProposalStatus } from "@/types/supabase";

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

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = parseStatus(params.status);

  const supabase = await createClient();
  const [proposals, stats] = await Promise.all([
    getProposals(supabase, { q: q || undefined, status }),
    getDashboardStats(supabase),
  ]);

  const hasFilters = Boolean(q || status);

  return (
    <div className="space-y-6">
      <StatsStrip stats={stats} />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Proposals</h1>
        <NewProposalButton />
      </div>

      <SearchFilterBar initialQuery={q} initialStatus={status ?? "all"} />

      {proposals.length === 0 ? (
        <EmptyState hasFilters={hasFilters} />
      ) : (
        <div className="rounded-lg border bg-background">
          <ProposalList proposals={proposals} />
        </div>
      )}
    </div>
  );
}
