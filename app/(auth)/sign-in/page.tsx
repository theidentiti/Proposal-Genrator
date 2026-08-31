import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata = { title: "Sign in | Proposal Generator" };

export default function SignInPage() {
  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">Welcome back.</p>
      </div>
      <SignInForm />
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-muted-foreground underline underline-offset-4">
          Forgot password?
        </Link>
        <Link href="/sign-up" className="font-medium underline underline-offset-4">
          Create account
        </Link>
      </div>
    </>
  );
}
