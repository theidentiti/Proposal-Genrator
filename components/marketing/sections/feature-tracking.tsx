import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const BULLETS = [
  "Opened, viewed again, signed, paid. Each with a timestamp.",
  "A status on every proposal in your dashboard, and a monthly total of what you have won.",
  "Signed confirmation and a PDF sent to both sides automatically.",
];

export function FeatureTracking() {
  return (
    <Section id="tracking">
      <Eyebrow className="mb-3">Tracking</Eyebrow>
      <DisplayHeading className="max-w-xl">Know the moment it lands.</DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        The worst part of sending a proposal is the silence that follows. You get told when it is
        opened, how many times, and where it stops. Follow up because you know something, not
        because it has been three days.
      </BodyText>

      <ul className="mt-8 space-y-4">
        {BULLETS.map((bullet) => (
          <li key={bullet} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <BodyText>{bullet}</BodyText>
          </li>
        ))}
      </ul>
    </Section>
  );
}
