"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EditableText } from "./editable-text";
import { SignaturePad } from "@/components/signature-pad";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { BlockRendererProps } from "./types";

interface SignatureBlockProps extends BlockRendererProps<"signature"> {
  slug?: string;
  proposalStatus?: string;
  signerName?: string | null;
  signedAt?: string | null;
}

// Captures a simple electronic signature audit trail (name, email,
// drawn/typed signature image, timestamp, IP, user agent, and the exact
// consent wording shown). This is NOT a legal opinion on whether that's
// sufficient for a binding signature in any given jurisdiction --
// confirm that with a lawyer before relying on it for anything with
// real legal weight. See app/p/[slug]/sign/route.ts for the write path.
export function SignatureBlock({
  block,
  editable,
  onChange,
  slug,
  proposalStatus,
  signerName,
  signedAt,
}: SignatureBlockProps) {
  const { settings } = block;
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSigned, setJustSigned] = useState<{ name: string; signedAt: string } | null>(null);

  const alreadySigned = Boolean(signerName && signedAt) || justSigned;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!slug || !signatureDataUrl) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/p/${slug}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signerName: name, signerEmail: email, signatureDataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setJustSigned({ name, signedAt: data.signedAt ?? new Date().toISOString() });
      router.refresh();
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (editable) {
    return (
      <div id="sign" className="mx-auto max-w-2xl px-4 py-10 sm:px-8">
        <div className="rounded-md border border-dashed p-6 text-center">
          <EditableText
            as="p"
            editable={editable}
            value={settings.consentText}
            className="text-sm text-muted-foreground"
            onChange={(consentText) => onChange?.({ consentText })}
          />
          <div className="mx-auto mt-4 h-24 w-full max-w-sm rounded-md border bg-muted/40" />
          <p className="mt-2 text-xs text-muted-foreground">
            Signature capture appears here on the public page.
          </p>
        </div>
      </div>
    );
  }

  if (alreadySigned) {
    const displayName = justSigned?.name ?? signerName;
    const displayDate = new Date(justSigned?.signedAt ?? signedAt ?? "").toLocaleString();
    return (
      <div id="sign" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
        <div className="rounded-md border bg-muted/20 p-6 text-center">
          <p className="font-medium">Signed by {displayName}</p>
          <p className="text-sm text-muted-foreground">{displayDate}</p>
          <p className="mt-3 text-sm text-muted-foreground">{settings.consentText}</p>
          {slug && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              render={<a href={`/p/${slug}/pdf`}>Download PDF</a>}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div id="sign" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-md border p-6"
        aria-label="Sign this proposal"
      >
        <p className="text-sm text-muted-foreground">{settings.consentText}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="signer-name">Full name</Label>
            <Input
              id="signer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signer-email">Email</Label>
            <Input
              id="signer-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Signature</Label>
          <SignaturePad typedName={name} onChange={setSignatureDataUrl} />
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={submitting || !name.trim() || !email.trim() || !signatureDataUrl || !proposalStatus}
        >
          {submitting ? "Signing…" : "Sign proposal"}
        </Button>
      </form>
    </div>
  );
}
