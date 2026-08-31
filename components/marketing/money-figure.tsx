"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const TRANSITION_MS = 500;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface MoneyFigureProps {
  amountMinor: number;
  currency: string;
  className?: string;
}

/** Tabular-mono money display with an animated count transition between
 * values. Reuses lib/format.ts's formatMoney (the product pack's pricing
 * display function) rather than a second implementation -- it has no
 * "server-only" restriction, so it's directly importable here with no
 * refactor needed. */
export function MoneyFigure({ amountMinor, currency, className }: MoneyFigureProps) {
  const [displayed, setDisplayed] = useState(amountMinor);
  const [prevAmount, setPrevAmount] = useState(amountMinor);

  // Adjust state during render in response to a prop change (React's
  // documented pattern for this, using state rather than a ref -- refs
  // can't be read or written during render) rather than in an effect:
  // with reduced motion there's nothing to animate, just a value to
  // reflect immediately.
  if (amountMinor !== prevAmount) {
    setPrevAmount(amountMinor);
    if (prefersReducedMotion()) {
      setDisplayed(amountMinor);
    }
  }

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const from = displayed;
    const to = amountMinor;
    if (from === to) return;

    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / TRANSITION_MS);
      // Ease out -- fast start, settles gently rather than stopping abruptly.
      const eased = 1 - (1 - progress) ** 3;
      setDisplayed(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
    // `displayed` is deliberately excluded: it's read once per animation
    // start as the interpolation's "from" value, and including it would
    // restart the effect (and the animation) on every animation frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amountMinor]);

  return (
    <span className={cn("font-mono tabular-nums", className)}>
      {formatMoney(displayed, currency)}
    </span>
  );
}
