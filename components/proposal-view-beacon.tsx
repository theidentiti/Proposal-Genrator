"use client";

import { useEffect } from "react";

// Fires once on mount, after the page has already painted -- doesn't
// block LCP/render. `keepalive` lets the request finish even if the
// visitor navigates away immediately.
export function ProposalViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    fetch(`/p/${slug}/view`, { method: "POST", keepalive: true }).catch(() => {
      // Best-effort. A missed view record isn't worth surfacing to the
      // visitor or retrying.
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
