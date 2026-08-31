import { Section } from "@/components/marketing/section";
import { DisplayHeading, Eyebrow } from "@/components/marketing/typography";

const BLOCKS = [
  "Private links. Every proposal URL is unguessable and expires on the date you set. Drafts are never publicly readable.",
  "Signatures stored privately. Signature images live in a private bucket and are served only through short lived signed links.",
  "Payments handled by Paystack and Stripe. Card details never touch our servers.",
  "Your data is yours. Export any proposal to PDF at any time. Delete your account and it goes with you.",
];

export function Security() {
  return (
    <Section id="security">
      <Eyebrow className="mb-3">Trust</Eyebrow>
      <DisplayHeading className="max-w-xl">Boring where it should be boring.</DisplayHeading>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {BLOCKS.map((block) => (
          <p key={block} className="text-base text-pretty text-muted-foreground">
            {block}
          </p>
        ))}
      </div>
    </Section>
  );
}
