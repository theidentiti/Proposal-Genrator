import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const BULLETS = [
  "Draw a signature with a finger, a stylus or a mouse, or type a name and have it set in script.",
  "Every signature is stored with the timestamp, the IP address, the device and a snapshot of the exact wording that was agreed to.",
  "Charge the full amount, a percentage deposit, or a fixed deposit you choose per proposal.",
  "Naira runs on Paystack. Every other currency runs on Stripe. Your client sees the amount clearly before they commit.",
];

export function FeatureSignAndPay() {
  return (
    <Section id="sign-and-pay">
      <Eyebrow className="mb-3">Signature and payment</Eyebrow>
      <DisplayHeading className="max-w-xl">
        The yes and the deposit happen in the same breath.
      </DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        A sticky bar sits at the bottom of every published proposal. Accept, sign, pay. Your
        client never leaves the page, never downloads anything, and never needs an account.
      </BodyText>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {BULLETS.map((bullet) => (
          <li key={bullet} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <BodyText>{bullet}</BodyText>
          </li>
        ))}
      </ul>

      <p className="mt-6 max-w-2xl text-sm text-muted-foreground">
        Proposal Generator captures a simple electronic signature with a full audit trail. It is
        not legal advice. If your work needs a qualified or advanced electronic signature in your
        jurisdiction, confirm the requirement with a lawyer.
      </p>
    </Section>
  );
}
