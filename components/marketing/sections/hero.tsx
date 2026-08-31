import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";
import { HeroDemo } from "@/components/marketing/sections/hero-demo";

export function Hero() {
  return (
    <Section className="pt-20 sm:pt-28">
      <Eyebrow className="mb-3">Proposals that close themselves</Eyebrow>
      <DisplayHeading as="h1" className="max-w-3xl">
        Send a proposal your client can sign and pay on the spot.
      </DisplayHeading>
      <BodyText className="mt-4 max-w-xl text-lg">
        Turn a brief into a branded proposal page in minutes. Your client opens one link on their
        phone, reads it, signs it, and pays the deposit before the call has cooled off.
      </BodyText>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          nativeButton={false}
          className="gap-2 border-none bg-[image:var(--gradient-brand)] text-white hover:opacity-90"
          render={
            <Link href="/sign-up">
              Start free, no card <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <Button
          variant="secondary"
          nativeButton={false}
          render={<Link href="#hero-demo">See a live proposal</Link>}
        />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Free while you are getting started. Paystack for Naira, Stripe for everything else.
      </p>

      <div className="mt-16">
        <HeroDemo />
      </div>
      <p className="mt-3 text-center font-mono text-xs text-muted-foreground">
        Live preview. This is the real published page, not a screenshot.
      </p>
    </Section>
  );
}
