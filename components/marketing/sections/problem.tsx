import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const CONTRAST_PAIRS: [string, string][] = [
  ["A PDF that pinches on mobile.", "A page built for the screen it opens on."],
  ["Print, sign, scan, resend.", "Sign with a finger, in the same tab."],
  ["Invoice later, chase forever.", "Deposit collected the moment they say yes."],
];

export function Problem() {
  return (
    <Section id="problem">
      <Eyebrow className="mb-3">The gap between yes and paid</Eyebrow>
      <DisplayHeading className="max-w-2xl">
        Your work wins the deal. Your paperwork loses the week.
      </DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        The call goes well. Then the proposal turns into a PDF that looks fine on your laptop and
        cramped on their phone. They say they will review it. Nobody knows if they opened it.
        Signing means printing, scanning or downloading some other tool. Paying means a separate
        invoice, a separate reminder, and a separate silence. By the time the money moves, the
        excitement has left the room.
      </BodyText>

      <ul className="mt-10 space-y-3">
        {CONTRAST_PAIRS.map(([before, after]) => (
          <li key={before} className="text-lg">
            <span className="text-muted-foreground">{before}</span>{" "}
            <span className="font-medium text-foreground">{after}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
