"use client";

import { useEffect, useRef, useState } from "react";
import { CoverBlock } from "@/components/blocks/cover-block";
import { PricingTableBlock } from "@/components/blocks/pricing-table-block";
import { StatusPill, type MarketingStatus } from "@/components/marketing/status-pill";
import type { Block } from "@/lib/blocks/block";

// Illustrative demo content -- a fictional example proposal (same
// convention as scripts/seed.mjs's demo data), not a real customer.
const DEMO_CURRENCY = "USD";
const OPTIONAL_ITEM_ID = "demo-launch-addon";

const coverBlock = {
  id: "demo-cover",
  type: "cover",
  schemaVersion: 1,
  settings: {
    headline: "Brand refresh for Nova Studio",
    subhead: "A new visual identity, ready to launch this quarter.",
    background: { type: "color", value: "#7c3aed" },
  },
} satisfies Extract<Block, { type: "cover" }>;

const pricingBlock = {
  id: "demo-pricing",
  type: "pricing_table",
  schemaVersion: 1,
  settings: {
    lineItems: [
      {
        id: "demo-identity",
        name: "Brand identity package",
        quantity: 1,
        unitPriceMinor: 350000,
        optional: false,
        includedByDefault: true,
      },
      {
        id: OPTIONAL_ITEM_ID,
        name: "Launch campaign add-on",
        quantity: 1,
        unitPriceMinor: 70000,
        optional: true,
        includedByDefault: true,
      },
    ],
    taxRatePercent: 0,
  },
} satisfies Extract<Block, { type: "pricing_table" }>;

type Step = "idle" | "toggling" | "signing" | "signed" | "paid";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The hero's live proposal demo (Prompt L3). Design decisions, per L3's
 * instruction to report rather than quietly improvise:
 *
 * - Reuses the real CoverBlock and PricingTableBlock display components
 *   (same ones the product renders on a published proposal) rather than
 *   duplicating their markup. PricingTableBlock needed a small
 *   backward-compatible refactor (optional controlled `overrides` props)
 *   since its optional-item toggle was private internal state -- the
 *   smallest shared change rather than a fork.
 * - Does NOT reuse the real SignatureBlock/PaymentBlock: those are live
 *   interactive forms wired to real API routes (name/email inputs, a
 *   submit button that POSTs to /p/[slug]/sign) and PaymentBlock calls
 *   useSearchParams(), which needs a Suspense boundary and real routing
 *   context. Embedding the literal forms in a scripted, non-interactive
 *   4-second demo would be the wrong tool -- a visitor could type into
 *   the fields and hit submit against a proposal that doesn't exist. The
 *   signature "draws itself" as a stroke-dashoffset animation on a
 *   stylized path (clearly illustrative, not a captured signature), and
 *   the status pill reuses the marketing StatusPill primitive.
 * - No real published demo proposal URL exists yet, so "See a live
 *   proposal" still anchors to this section rather than opening one --
 *   flagged in the build report as still owed (the copy pack's own
 *   "Notes for Emmanuel" lists this as outstanding).
 * - CLS: all blocks are present from first render; the sequence only
 *   changes values within them (price, pill text, stroke offset), never
 *   mounts/unmounts content or changes the frame's size, so there's
 *   nothing to reflow. Not independently measured with Lighthouse (no
 *   such tooling available in this environment) -- reasoned from
 *   construction instead of measured, and said so rather than guessing
 *   a number.
 */
export function HeroDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const reduced = prefersReducedMotion();

  const [step, setStep] = useState<Step>(reduced ? "paid" : "idle");
  const [overrides, setOverrides] = useState<Record<string, boolean>>(
    reduced ? { [OPTIONAL_ITEM_ID]: false } : {},
  );

  useEffect(() => {
    if (reduced || startedRef.current) return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        observer.disconnect();

        const timers = [
          setTimeout(() => {
            setOverrides({ [OPTIONAL_ITEM_ID]: false });
            setStep("toggling");
          }, 700),
          setTimeout(() => setStep("signing"), 1600),
          setTimeout(() => setStep("signed"), 2600),
          setTimeout(() => setStep("paid"), 3400),
        ];
        return () => timers.forEach(clearTimeout);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  const pillStatus: MarketingStatus = step === "signed" ? "signed" : step === "paid" ? "paid" : "sent";
  const signatureVisible = step === "signing" || step === "signed" || step === "paid";

  return (
    <div
      id="hero-demo"
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
    >
      <div className="flex items-center gap-3 border-b border-border bg-secondary px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </div>
        <div className="flex-1 rounded-md bg-background px-3 py-1 text-center font-mono text-xs text-muted-foreground">
          proposalgenerator.app/p/demo
        </div>
        <StatusPill status={pillStatus} />
      </div>

      <CoverBlock block={coverBlock} editable={false} />
      <PricingTableBlock
        block={pricingBlock}
        editable={false}
        currency={DEMO_CURRENCY}
        overrides={overrides}
        onOverridesChange={setOverrides}
      />

      <div className="mx-auto max-w-2xl px-4 pb-10 sm:px-8">
        <div className="rounded-md border p-6 text-center">
          <p className="text-sm text-muted-foreground">
            By signing below, I agree to the terms outlined in this proposal.
          </p>
          <div className="mx-auto mt-4 flex h-24 w-full max-w-sm items-center justify-center rounded-md border bg-muted/40">
            <svg viewBox="0 0 200 60" className="h-12 w-40" aria-hidden>
              <path
                d="M10 42 Q 28 12, 46 36 T 88 30 Q 108 14, 128 40 T 190 24"
                fill="none"
                stroke="#1a1523"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={1}
                style={{
                  strokeDasharray: 1,
                  strokeDashoffset: signatureVisible ? 0 : 1,
                  transition: "stroke-dashoffset 900ms ease-out",
                }}
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
