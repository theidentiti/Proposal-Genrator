import Link from "next/link";
import { FileText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "./status-badge";
import { formatMoney, formatRelativeDate } from "@/lib/format";
import type { RecentProposalRow } from "../queries";

export function RecentProposals({ proposals }: { proposals: RecentProposalRow[] }) {
  if (proposals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="rounded-full bg-muted p-3">
          <FileText className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="font-medium">No proposals yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first proposal, or start from a template.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {proposals.map((proposal) => (
          <TableRow key={proposal.id}>
            <TableCell className="font-medium">
              <Link href={`/dashboard/proposals/${proposal.id}`} className="hover:underline">
                {proposal.title}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">{proposal.client_name ?? "—"}</TableCell>
            <TableCell>
              <StatusBadge status={proposal.status} />
            </TableCell>
            <TableCell className="text-right">
              {formatMoney(proposal.total_amount_minor, proposal.currency)}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatRelativeDate(proposal.updated_at)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
