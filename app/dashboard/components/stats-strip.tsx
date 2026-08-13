import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import type { DashboardStats } from "../queries";

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card className="py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm font-normal text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-1">
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}

export function StatsStrip({ stats }: { stats: DashboardStats }) {
  const wonLabel =
    stats.wonThisMonth.length === 0
      ? formatMoney(0, "USD")
      : stats.wonThisMonth
          .map((w) => formatMoney(w.amountMinor, w.currency))
          .join(" · ");

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatTile label="Sent this month" value={String(stats.sentThisMonth)} />
      <StatTile label="Signed this month" value={String(stats.signedThisMonth)} />
      <StatTile label="Paid this month" value={String(stats.paidThisMonth)} />
      <StatTile label="Value won this month" value={wonLabel} />
    </div>
  );
}
