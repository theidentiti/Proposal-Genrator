import Link from "next/link";
import { Button } from "@/components/ui/button";

// Minimal placeholder landing page. Real visual design happens in a later
// build session (the "visual direction pass") -- this just needs to exist
// and route somewhere sensible.
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <div className="space-y-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Proposal Generator</h1>
        <p className="mx-auto max-w-md text-muted-foreground">
          Build web-based proposals, publish them, and get them signed and paid on the same page.
        </p>
        <div className="flex justify-center gap-3">
          <Button render={<Link href="/sign-up">Get started</Link>} />
          <Button variant="outline" render={<Link href="/sign-in">Sign in</Link>} />
        </div>
      </div>
    </main>
  );
}
