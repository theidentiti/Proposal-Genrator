import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getDashboardStats, getRecentProposals } from "./queries";
import { StatsStrip } from "./components/stats-strip";
import { RecentProposals } from "./components/recent-proposals";
import { NewProposalButton } from "./components/new-proposal-button";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const [stats, recentProposals] = await Promise.all([
    getDashboardStats(supabase),
    getRecentProposals(supabase, 5),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/dashboard/templates">Browse templates</Link>}
          />
          <NewProposalButton />
        </div>
      </div>

      <StatsStrip stats={stats} />

      <div className="overflow-hidden rounded-xl border bg-card ring-1 ring-foreground/10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4">
          <h2 className="text-base font-semibold">Recent proposals</h2>
          <Link
            href="/dashboard/proposals"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </div>

        <RecentProposals proposals={recentProposals} />
      </div>
    </div>
  );
}
