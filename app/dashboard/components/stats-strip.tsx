import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import type { DashboardStats } from "../queries";

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card className="py-5">
      <CardHeader className="px-5 pb-0">
        <CardTitle className="text-sm font-normal text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="px-5 pt-2">
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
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
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatTile label="Sent this month" value={String(stats.sentThisMonth)} />
      <StatTile label="Signed this month" value={String(stats.signedThisMonth)} />
      <StatTile label="Paid this month" value={String(stats.paidThisMonth)} />
      <StatTile label="Value won this month" value={wonLabel} />
    </div>
  );
}
