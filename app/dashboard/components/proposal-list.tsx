"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "./status-badge";
import { ProposalRowActions } from "./proposal-row-actions";
import { formatMoney, formatRelativeDate } from "@/lib/format";
import type { ProposalListRow } from "../queries";
import { archiveProposalAction, deleteProposalAction, duplicateProposalAction } from "../actions";

type OptimisticUpdate =
  | { type: "remove"; id: string }
  | { type: "archive"; id: string };

export function ProposalList({ proposals }: { proposals: ProposalListRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [optimisticProposals, applyOptimistic] = useOptimistic(
    proposals,
    (state, update: OptimisticUpdate) => {
      if (update.type === "remove") {
        return state.filter((p) => p.id !== update.id);
      }
      if (update.type === "archive") {
        return state.map((p) => (p.id === update.id ? { ...p, status: "archived" as const } : p));
      }
      return state;
    },
  );

  function handleArchive(id: string) {
    startTransition(async () => {
      applyOptimistic({ type: "archive", id });
      try {
        await archiveProposalAction(id);
      } catch {
        toast.error("Couldn't archive that proposal. It's back in the list.");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      applyOptimistic({ type: "remove", id });
      try {
        await deleteProposalAction(id);
      } catch {
        toast.error("Couldn't delete that proposal.");
      }
    });
  }

  function handleDuplicate(id: string) {
    startTransition(async () => {
      const toastId = toast.loading("Duplicating…");
      try {
        await duplicateProposalAction(id);
        toast.success("Proposal duplicated", { id: toastId });
      } catch {
        toast.error("Couldn't duplicate that proposal.", { id: toastId });
      }
    });
  }

  return (
    <Table aria-busy={isPending}>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Updated</TableHead>
          <TableHead className="text-right">Views</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {optimisticProposals.map((proposal) => (
          <TableRow key={proposal.id}>
            <TableCell className="font-medium">{proposal.title}</TableCell>
            <TableCell className="text-muted-foreground">
              {proposal.client_name ?? "—"}
            </TableCell>
            <TableCell>
              <StatusBadge status={proposal.status} />
            </TableCell>
            <TableCell className="text-right">
              {formatMoney(proposal.total_amount_minor, proposal.currency)}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatRelativeDate(proposal.updated_at)}
            </TableCell>
            <TableCell className="text-right text-muted-foreground">
              {proposal.proposal_views[0]?.count ?? 0}
            </TableCell>
            <TableCell>
              <ProposalRowActions
                id={proposal.id}
                slug={proposal.slug}
                title={proposal.title}
                onDuplicate={handleDuplicate}
                onArchive={handleArchive}
                onDelete={handleDelete}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
