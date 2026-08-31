import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata = { title: "Sign up | Proposal Generator" };

export default function SignUpPage() {
  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Start building proposals in minutes.
        </p>
      </div>
      <SignUpForm />
      <p className="text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}
