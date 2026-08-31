import { cn } from "@/lib/utils";

export type MarketingStatus = "draft" | "sent" | "viewed" | "signed" | "paid" | "expired";

const LABEL: Record<MarketingStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  signed: "Signed",
  paid: "Paid",
  expired: "Expired",
};

// Same semantic grouping the product's StatusBadge uses (signed/paid are
// the states worth celebrating, expired reads negative, draft/sent/viewed
// are neutral) -- just expressed in the marketing site's own token set
// (Accepted, not the app's violet) rather than shared component code.
const CLASSES: Record<MarketingStatus, string> = {
  draft: "border border-border text-muted-foreground",
  sent: "bg-secondary text-secondary-foreground",
  viewed: "bg-secondary text-secondary-foreground",
  signed: "bg-[color-mix(in_oklch,var(--accepted),transparent_88%)] text-[var(--accepted)]",
  paid: "bg-[color-mix(in_oklch,var(--accepted),transparent_88%)] text-[var(--accepted)]",
  expired: "bg-[color-mix(in_oklch,var(--destructive),transparent_88%)] text-destructive",
};

export function StatusPill({ status, className }: { status: MarketingStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        CLASSES[status],
        className,
      )}
    >
      {LABEL[status]}
    </span>
  );
}
