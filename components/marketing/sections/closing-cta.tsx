import Link from "next/link";
import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText } from "@/components/marketing/typography";
import { Button } from "@/components/ui/button";

export function ClosingCta() {
  return (
    <Section id="closing-cta" inverted className="text-center">
      <DisplayHeading as="h2" className="mx-auto max-w-2xl">
        The next proposal you send could be signed before lunch.
      </DisplayHeading>
      <BodyText className="mx-auto mt-4 max-w-xl">
        Start free. Build one proposal. Send the link. If it does not feel better than the PDF you
        sent last week, you have lost fifteen minutes.
      </BodyText>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          className="border-none bg-[image:var(--gradient-brand)] text-white hover:opacity-90"
          render={<Link href="/sign-up">Start free, no card</Link>}
        />
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link href="#hero-demo">See a live proposal</Link>}
        />
      </div>
    </Section>
  );
}
