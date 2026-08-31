import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  if (hasFilters) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="font-medium">No proposals match your search</p>
        <p className="text-sm text-muted-foreground">Try a different search term or status.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <div className="rounded-full bg-muted p-3">
        <FileText className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">No proposals yet</p>
        <p className="text-sm text-muted-foreground">
          Create your first proposal to get started.
        </p>
      </div>
      <Button nativeButton={false} render={<Link href="/dashboard/proposals/new">New proposal</Link>} />
    </div>
  );
}
