import { Section } from "@/components/marketing/section";

// Placeholder per the copy deck: no fake logos, no invented customer count.
// Shown in dev with a visible dashed outline and "PROOF PENDING"; hidden
// entirely in production unless NEXT_PUBLIC_SHOW_PROOF=true is set (it
// isn't yet -- there's no real proof to show).
export function ProofStrip() {
  const showInProd = process.env.NEXT_PUBLIC_SHOW_PROOF === "true";
  if (process.env.NODE_ENV === "production" && !showInProd) return null;

  return (
    <Section className="py-8 sm:py-8">
      <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-6">
        <p className="font-mono text-sm tracking-wide text-muted-foreground">PROOF PENDING</p>
      </div>
    </Section>
  );
}
