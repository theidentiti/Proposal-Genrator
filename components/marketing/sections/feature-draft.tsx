import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const BULLETS = [
  "Your template order is never rearranged. The sequence that converts is the asset, so the draft fills your sections instead of inventing its own.",
  "It will not make things up about you. Case studies, metrics and credentials come from your company profile or they do not appear at all. Anything it cannot ground is flagged for you before you publish.",
  "Prices stay empty until you set them. The editor will not let you publish a proposal with an unpriced line item.",
];

export function FeatureDraft() {
  return (
    <Section id="draft">
      <Eyebrow className="mb-3">First draft</Eyebrow>
      <DisplayHeading className="max-w-xl">
        Write the proposal in the time it takes to make coffee.
      </DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        Describe the project the way you would explain it to a colleague. Attach the call
        transcript or the client brief if you have one. Pick the template you want it poured into.
        You get a full draft, section by section, in your structure.
      </BodyText>

      <ul className="mt-8 space-y-4">
        {BULLETS.map((bullet) => (
          <li key={bullet} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <BodyText>{bullet}</BodyText>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted-foreground">
        Drafting is assistive. You review and approve every word before a client sees it.
      </p>
    </Section>
  );
}
