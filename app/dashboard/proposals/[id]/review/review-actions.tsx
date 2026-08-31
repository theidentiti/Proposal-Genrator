"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Link as LinkIcon, RefreshCw, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publishProposalAction, regenerateProposalAction } from "../actions";

interface ReviewActionsProps {
  proposalId: string;
  slug: string;
  isPublished: boolean;
  canRegenerate: boolean;
}

export function ReviewActions({ proposalId, slug, isPublished, canRegenerate }: ReviewActionsProps) {
  const router = useRouter();
  const [published, setPublished] = useState(isPublished);
  const [isPublishing, startPublishTransition] = useTransition();
  const [isRegenerating, startRegenerateTransition] = useTransition();

  function handlePublish() {
    startPublishTransition(async () => {
      const result = await publishProposalAction(proposalId);
      if (result.status === "published") {
        setPublished(true);
        toast.success("Published. The link is live.");
      } else {
        toast.error(result.message ?? "Couldn't publish this proposal.");
      }
    });
  }

  function handleRegenerate() {
    startRegenerateTransition(async () => {
      const result = await regenerateProposalAction(proposalId);
      if (result.status === "regenerated") {
        toast.success("Regenerated.");
        router.refresh();
      } else {
        toast.error(result.message ?? "Couldn't regenerate this proposal.");
      }
    });
  }

  async function copyLink() {
    const siteUrl = window.location.origin;
    await navigator.clipboard.writeText(`${siteUrl}/p/${slug}`);
    toast.success("Link copied");
  }

  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="ghost" size="sm" nativeButton={false} render={<Link href={`/dashboard/proposals/${proposalId}`}>Edit manually</Link>} />
      {canRegenerate && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRegenerate}
          disabled={isRegenerating}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {isRegenerating ? "Regenerating…" : "Regenerate"}
        </Button>
      )}
      {published && (
        <Button type="button" variant="outline" size="sm" onClick={copyLink}>
          <LinkIcon className="h-3.5 w-3.5" /> Copy link
        </Button>
      )}
      <Button type="button" size="sm" onClick={handlePublish} disabled={isPublishing}>
        <Rocket className="h-3.5 w-3.5" />
        {isPublishing ? "Publishing…" : published ? "Republish" : "Publish"}
      </Button>
    </div>
  );
}
