"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { signInAction, magicLinkAction } from "../actions";
import { authActionInitialState } from "../auth-action-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

function PasswordForm() {
  const [state, formAction] = useActionState(signInAction, authActionInitialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      {state.status === "error" && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}
      <SubmitButton label="Sign in" pendingLabel="Signing in…" />
    </form>
  );
}

function MagicLinkForm() {
  const [state, formAction] = useActionState(magicLinkAction, authActionInitialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="magic-email">Email</Label>
        <Input id="magic-email" name="email" type="email" required autoComplete="email" />
      </div>
      {state.status === "error" && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p className="text-sm text-emerald-600" role="status">
          {state.message}
        </p>
      )}
      <SubmitButton label="Send magic link" pendingLabel="Sending…" />
    </form>
  );
}

export function SignInForm() {
  const [mode, setMode] = useState<"password" | "magic-link">("password");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded px-3 py-1.5 transition-colors ${
            mode === "password" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => setMode("magic-link")}
          className={`rounded px-3 py-1.5 transition-colors ${
            mode === "magic-link" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          Magic link
        </button>
      </div>
      {mode === "password" ? <PasswordForm /> : <MagicLinkForm />}
    </div>
  );
}
