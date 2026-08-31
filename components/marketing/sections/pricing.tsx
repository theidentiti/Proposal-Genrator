"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

// CONFIRM BEFORE SHIPPING: these amounts are the copy deck's proposed
// structure, not verified prices -- Emmanuel sets the final numbers.
// Prompt L4 moves this into a shared lib/plans.ts config (with NGN/USD
// minor units, a real currency/billing toggle, and JSON-LD generated from
// the same source) so a price change is one edit instead of a hunt
// through JSX. This section only pours in the given copy; annual prices
// are derived here as monthly x 10 per the copy's own "two months free"
// rule, not a separate given figure.
const PLANS = [
  {
    name: "Starter",
    price: "Free",
    priceLine: "Forever, no card",
    audience: "Your first few proposals",
    features: [
      "3 live proposals at a time",
      "5 AI drafts a month",
      "Signature capture and PDF export",
      "Open and view tracking",
      "Proposal Generator badge on published pages",
    ],
    button: "Start free",
    recommended: false,
  },
  {
    name: "Pro",
    ngn: 18000,
    usd: 19,
    priceLine: "Or two months free on annual",
    audience: "Freelancers sending real proposals",
    features: [
      "Unlimited proposals",
      "100 AI drafts a month",
      "Collect payments with Paystack and Stripe",
      "Your logo, your brand colour, no Proposal Generator badge",
      "Unlimited saved templates",
      "Deposit or full payment on any proposal",
      "Email notifications on open, sign and payment",
    ],
    button: "Start free, upgrade later",
    recommended: true,
  },
  {
    name: "Studio",
    ngn: 55000,
    usd: 59,
    priceLine: "Includes 5 seats",
    audience: "Small teams sending together",
    features: [
      "Everything in Pro",
      "5 team seats, add more anytime",
      "Shared template library",
      "Custom domain on published proposals",
      "500 AI drafts a month across the team",
      "Priority support",
    ],
    button: "Start free",
    recommended: false,
  },
] as const;

export function Pricing() {
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  return (
    <Section id="pricing">
      <Eyebrow className="mb-3">Pricing</Eyebrow>
      <DisplayHeading className="max-w-xl">Free until it is making you money.</DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        Prices in Naira for Nigerian accounts and dollars everywhere else. Switch billing currency
        in settings. Annual billing gives you two months free.
      </BodyText>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="inline-flex rounded-full border border-border p-1 text-sm">
          {(["NGN", "USD"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-full border border-border p-1 text-sm">
          {(["monthly", "annual"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBilling(b)}
              className={cn(
                "rounded-full px-3 py-1 capitalize transition-colors",
                billing === b ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {b === "annual" ? "Annual, save 2 months" : b}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const amount =
            "ngn" in plan
              ? currency === "NGN"
                ? plan.ngn
                : plan.usd
              : null;
          const displayedAmount = amount !== null && billing === "annual" ? amount * 10 : amount;

          return (
            <div
              key={plan.name}
              className={cn(
                "rounded-2xl border p-6",
                plan.recommended ? "border-primary" : "border-border",
              )}
            >
              {plan.recommended && (
                <p className="mb-3 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-primary">
                  Most picked
                </p>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {displayedAmount === null
                  ? "price" in plan
                    ? plan.price
                    : null
                  : `${currency === "NGN" ? "₦" : "$"}${displayedAmount.toLocaleString()}`}
                {displayedAmount !== null && (
                  <span className="text-base font-normal text-muted-foreground">
                    {" "}
                    / {billing === "annual" ? "year" : "month"}
                  </span>
                )}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{plan.priceLine}</p>
              <p className="mt-4 text-sm font-medium">{plan.audience}</p>

              <ul className="mt-4 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                nativeButton={false}
                className={cn(
                  "mt-6 w-full",
                  plan.recommended && "border-none bg-[image:var(--gradient-brand)] text-white hover:opacity-90",
                )}
                variant={plan.recommended ? "default" : "outline"}
                render={
                  <Link href={`/sign-up?plan=${plan.name.toLowerCase()}`}>{plan.button}</Link>
                }
              />
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Payment processing fees are charged by Paystack or Stripe at their standard rates.
        Proposal Generator does not take a percentage of what you get paid.
      </p>
    </Section>
  );
}
