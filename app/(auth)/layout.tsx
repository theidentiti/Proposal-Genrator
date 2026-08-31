import Link from "next/link";
import { LogoMark } from "@/components/logo-mark";
import { AuthVisualPanel } from "./auth-visual-panel";

// Re-skinned to match the landing page's brand (marketing-theme: Paper/Ink,
// Brand Magenta, rounder radius) instead of the app's dark violet theme --
// see CLAUDE-LANDING.md's Design tokens section. The right panel reuses the
// closing CTA's dark "inverted" scope (globals.css: .marketing-inverted) so
// the gradient/quote card pick up the right colours for free.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing-theme flex min-h-full flex-1 bg-background text-foreground">
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-20">
        <Link href="/" className="mb-16 flex items-center gap-2 text-lg font-semibold tracking-tight">
          <LogoMark className="h-8 w-8" />
          Proposal Generator
        </Link>
        <div className="mx-auto w-full max-w-sm space-y-6">{children}</div>
      </div>

      <AuthVisualPanel />
    </div>
  );
}
