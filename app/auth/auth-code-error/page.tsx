import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Link expired | Proposal Generator" };

export default function AuthCodeErrorPage() {
  return (
    <div className="marketing-theme flex flex-1 items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">That link is invalid or has expired</h1>
          <p className="text-sm text-muted-foreground">
            Links expire after a while, and can only be used once. Request a new one below.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button nativeButton={false} render={<Link href="/sign-in">Back to sign in</Link>} />
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/forgot-password">Request a new reset link</Link>}
          />
        </div>
      </div>
    </div>
  );
}
