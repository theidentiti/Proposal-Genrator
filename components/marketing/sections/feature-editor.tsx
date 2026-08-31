import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const BULLETS = [
  "Sections for cover, scope, pricing, timeline, team, testimonials, FAQ and terms.",
  "A pricing table with quantities, tax and optional line items your client can switch on or off. The total updates live for both of you.",
  "Brand colour, logo, currency and expiry date live in one settings drawer.",
  "Autosave with a real saved indicator, so you can close the tab mid sentence.",
];

export function FeatureEditor() {
  return (
    <Section id="editor">
      <Eyebrow className="mb-3">The editor</Eyebrow>
      <DisplayHeading className="max-w-xl">Edit on the page, not in a form.</DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        Click the headline and type. Drag a section to move it. The canvas you edit is the exact
        page your client opens, so there is no preview surprise and no export step.
      </BodyText>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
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
