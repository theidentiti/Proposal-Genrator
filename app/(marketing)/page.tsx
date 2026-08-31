import type { Metadata } from "next";
import { Header } from "@/components/marketing/header";
import { Footer } from "@/components/marketing/footer";
import { Hero } from "@/components/marketing/sections/hero";
import { ProofStrip } from "@/components/marketing/sections/proof-strip";
import { Problem } from "@/components/marketing/sections/problem";
import { HowItWorks } from "@/components/marketing/sections/how-it-works";
import { FeatureDraft } from "@/components/marketing/sections/feature-draft";
import { FeatureEditor } from "@/components/marketing/sections/feature-editor";
import { FeatureSignAndPay } from "@/components/marketing/sections/feature-sign-pay";
import { FeatureTracking } from "@/components/marketing/sections/feature-tracking";
import { Templates } from "@/components/marketing/sections/templates";
import { Security } from "@/components/marketing/sections/security";
import { Comparison } from "@/components/marketing/sections/comparison";
import { Pricing } from "@/components/marketing/sections/pricing";
import { Faq } from "@/components/marketing/sections/faq";
import { ClosingCta } from "@/components/marketing/sections/closing-cta";

export const metadata: Metadata = {
  title: "Proposal Generator | Proposals your clients can sign and pay on the spot",
  description:
    "Build a branded proposal page in minutes. Send one link. Your client reads it on their phone, signs it, and pays the deposit without leaving the page. Paystack and Stripe supported.",
  openGraph: {
    title: "Send a proposal your client can sign and pay on the spot.",
    description: "From brief to signed and paid, in one link.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Send a proposal your client can sign and pay on the spot.",
    description: "From brief to signed and paid, in one link.",
  },
};

export default function MarketingHome() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <ProofStrip />
        <Problem />
        <HowItWorks />
        <FeatureDraft />
        <FeatureEditor />
        <FeatureSignAndPay />
        <FeatureTracking />
        <Templates />
        <Security />
        <Comparison />
        <Pricing />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
