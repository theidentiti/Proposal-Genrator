"use client";

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatRelativeDate } from "@/lib/format";
import type { ProposalViewRow } from "../queries";

function sourceLabel(referrer: string | null): string {
  if (!referrer) return "Direct link";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "Direct link";
  }
}

export function ViewActivityDrawer({ views }: { views: ProposalViewRow[] }) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            <Eye className="h-3.5 w-3.5" /> Activity{views.length > 0 ? ` (${views.length})` : ""}
          </Button>
        }
      />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>View activity</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Total views</p>
              <p className="text-2xl font-semibold tabular-nums">{views.length}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Last viewed</p>
              <p className="text-sm font-medium">
                {views[0] ? formatRelativeDate(views[0].viewed_at) : "Never"}
              </p>
            </div>
          </div>

          {views.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No views yet. Views appear here as soon as the client opens the link.
            </p>
          ) : (
            <ul className="max-h-96 space-y-2 overflow-y-auto">
              {views.map((view) => (
                <li
                  key={view.id}
                  className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm"
                >
                  <span>
                    {new Date(view.viewed_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <span className="shrink-0 text-muted-foreground">{sourceLabel(view.referrer)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
