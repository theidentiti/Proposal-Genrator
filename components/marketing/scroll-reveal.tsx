"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// One shared configuration, referenced by every ScrollReveal instance --
// per Prompt L1, no scattered per-component animation tuning.
const OBSERVER_OPTIONS: IntersectionObserverInit = {
  threshold: 0.2,
  rootMargin: "0px 0px -10% 0px",
};

interface ScrollRevealProps {
  className?: string;
  children: React.ReactNode;
}

/** Reveals children with a fade/rise as they scroll into view, once. Shows
 * the end state immediately with no animation when prefers-reduced-motion
 * is set, per CLAUDE-LANDING.md's motion rule. */
export function ScrollReveal({ className, children }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Lazy initializer -- computed once on mount, not set from inside an
  // effect, so there's no synchronous setState-in-effect for the
  // reduced-motion case.
  const [visible, setVisible] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, OBSERVER_OPTIONS);

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-700 ease-out",
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
