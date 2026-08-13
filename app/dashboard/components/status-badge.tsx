import { Badge } from "@/components/ui/badge";
import type { ProposalStatus } from "@/types/supabase";

const STATUS_LABEL: Record<ProposalStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  signed: "Signed",
  paid: "Paid",
  expired: "Expired",
  declined: "Declined",
  archived: "Archived",
};

// Maps each status to a shadcn Badge variant. "paid" and "signed" are the
// two states worth visually celebrating; "declined"/"expired" read as
// negative; everything else is neutral.
const STATUS_VARIANT: Record<ProposalStatus, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline",
  sent: "secondary",
  viewed: "secondary",
  signed: "default",
  paid: "default",
  expired: "destructive",
  declined: "destructive",
  archived: "outline",
};

export function StatusBadge({ status }: { status: ProposalStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
