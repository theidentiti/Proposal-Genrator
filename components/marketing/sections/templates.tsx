import { Section } from "@/components/marketing/section";
import { DisplayHeading, BodyText, Eyebrow } from "@/components/marketing/typography";
import type { TemplatePreviewVariant } from "@/app/(marketing)/template-preview/[variant]/route";

// Generated illustrative previews (see the template-preview route) rather
// than screenshots of real seeded system templates, which don't exist yet
// at build time -- not stock photography, not a claim about real customers.
const VARIANTS: TemplatePreviewVariant[] = ["studio", "agency", "consulting", "freelance"];

export function Templates() {
  return (
    <Section id="templates">
      <Eyebrow className="mb-3">Templates</Eyebrow>
      <DisplayHeading className="max-w-xl">
        Start from something that has already been paid for.
      </DisplayHeading>
      <BodyText className="mt-4 max-w-2xl">
        Save any proposal you have sent as a reusable template, or start from one of ours. Client
        name, project name and scope drop in automatically, so reuse takes seconds and never
        leaves the last client&apos;s name in paragraph four.
      </BodyText>

      <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
        {VARIANTS.map((variant) => (
          <div
            key={variant}
            className="aspect-[400/520] w-48 shrink-0 overflow-hidden rounded-xl border border-border"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/template-preview/${variant}`}
              alt="Template preview"
              width={400}
              height={520}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </Section>
  );
}
