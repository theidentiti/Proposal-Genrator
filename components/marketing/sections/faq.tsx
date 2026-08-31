import { Section } from "@/components/marketing/section";
import { DisplayHeading, Eyebrow } from "@/components/marketing/typography";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    question: "Is a signature collected here legally binding?",
    answer:
      "It captures a simple electronic signature with a full audit trail: the drawn signature, the signer name and email, the timestamp, the IP address, the device, and a snapshot of the exact terms shown on screen. That is what most freelance and agency work needs. It is not legal advice, and some contracts in some jurisdictions require a qualified or advanced electronic signature. If yours might, check with a lawyer before you rely on it.",
  },
  {
    question: "Does my client need an account?",
    answer: "No. They open a link, read, sign and pay. Nothing to download, nothing to register for.",
  },
  {
    question: "How do payments actually reach me?",
    answer:
      "Naira payments run through your Paystack account and dollar payments through your Stripe account. You connect them once in settings. Money settles to you on their normal schedule. We never hold your funds and we do not take a cut of the payment.",
  },
  {
    question: "Can I collect a deposit instead of the full amount?",
    answer:
      "Yes. Per proposal you can ask for the full amount, a percentage, or a fixed deposit you set. The client sees exactly what they are paying before they confirm.",
  },
  {
    question: "Will the AI make things up about my business?",
    answer:
      "It is not allowed to. It can only make factual claims about you using the company profile you fill in. Case studies, metrics, credentials and team members are never invented. If it cannot ground a claim it leaves a placeholder and flags it for your review, and it never sets a price you did not give it.",
  },
  {
    question: "Can I use my own proposal templates?",
    answer:
      "Yes, and you should. Save any proposal you have sent as a template, or import the structure you already use. Your section order is preserved exactly, because that order is what closes.",
  },
  {
    question: "What happens when a proposal expires?",
    answer:
      "The link stops rendering the proposal and shows an expired state instead. You choose the expiry date per proposal, or leave it open.",
  },
  {
    question: "Can I export to PDF?",
    answer:
      "Yes. Every proposal exports to PDF, and a signed copy with the signature, signer details and final pricing is generated automatically and emailed to both sides.",
  },
  {
    question: "What if I stop paying?",
    answer:
      "Your published proposals keep working and your data stays exportable. You drop back to the Starter limits for creating new ones.",
  },
];

export function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <Section id="faq">
      {/* Generated from the same FAQ_ITEMS array rendered below, so the
          visible copy and the structured data can never drift apart. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Eyebrow className="mb-3">Questions</Eyebrow>
      <DisplayHeading className="max-w-xl">
        The things people ask before they sign up.
      </DisplayHeading>

      <Accordion className="mt-8" defaultValue={[FAQ_ITEMS[0].question]}>
        {FAQ_ITEMS.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger className="text-base">{item.question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
