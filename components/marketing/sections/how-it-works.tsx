import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";

const STEPS = [
  {
    number: "01",
    title: "Start from a brief or a template",
    body: "Paste the brief from your discovery call, or pick a template you already know converts. You get a structured first draft with your sections in your order, not a blank page and a blinking cursor.",
  },
  {
    number: "02",
    title: "Make it yours, fast",
    body: "Edit directly on the page. Drop in scope, timeline, pricing and optional add ons. Set your brand colour and logo once and every proposal after that carries it.",
  },
  {
    number: "03",
    title: "Send one link",
    body: "Publish and share the URL. Your client reads, toggles the optional items they want, signs, and pays. You get the notification, the PDF and the money.",
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      <Eyebrow className="mb-3">Three steps</Eyebrow>
      <DisplayHeading className="max-w-xl">Brief in. Signed and paid out.</DisplayHeading>

      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {STEPS.map(({ number, title, body }) => (
          <div key={number}>
            <p className="font-mono text-sm text-primary">{number}</p>
            <h3 className="mt-2 text-lg font-semibold">{title}</h3>
            <BodyText className="mt-2">{body}</BodyText>
          </div>
        ))}
      </div>
    </Section>
  );
}
