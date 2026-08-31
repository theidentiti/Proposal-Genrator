"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

// Scroll-condense behaviour (transparent over hero -> solid Paper bar on
// scroll) is deferred -- not asked for until the motion pass.
const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#draft" },
  { label: "Templates", href: "#templates" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function Header() {
  return (
    <header className="marketing-theme border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold">
          Proposal Generator
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sign-in">Sign in</Link>} />
          <Button size="sm" nativeButton={false} render={<Link href="/sign-up">Start free</Link>} />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Button size="sm" nativeButton={false} render={<Link href="/sign-up">Start free</Link>} />
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Menu"><Menu className="h-5 w-5" /></Button>} />
            <SheetContent side="right" className="marketing-theme bg-background text-foreground">
              <nav className="flex flex-col gap-4 p-6 text-base">
                {NAV_LINKS.map(({ label, href }) => (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ))}
                <Link href="/sign-in" className="text-muted-foreground">
                  Sign in
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
