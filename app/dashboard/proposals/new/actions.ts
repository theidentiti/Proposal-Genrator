"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateProposalDraft } from "@/lib/ai/generate-proposal-draft";
import { buildProposalContent } from "@/lib/ai/build-proposal-content";
import type { GenerateActionState } from "./generate-action-state";

export async function generateProposalAction(
  _prevState: GenerateActionState,
  formData: FormData,
): Promise<GenerateActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const jobDescription = String(formData.get("jobDescription") ?? "").trim();
  const clientName = String(formData.get("clientName") ?? "").trim();
  const clientEmail = String(formData.get("clientEmail") ?? "").trim();
  const currency = String(formData.get("currency") ?? "USD")
    .trim()
    .toUpperCase();
  const amountRaw = Number(formData.get("totalAmount"));

  if (jobDescription.length < 20) {
    return {
      status: "error",
      message: "Paste a fuller job description (at least a couple of sentences).",
    };
  }
  if (!clientName) {
    return { status: "error", message: "Client name is required." };
  }
  if (!clientEmail || !clientEmail.includes("@")) {
    return { status: "error", message: "A valid client email is required." };
  }
  if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
    return { status: "error", message: "Enter a total amount greater than zero." };
  }

  const totalAmountMinor = Math.round(amountRaw * 100);

  let title: string;
  let content: ReturnType<typeof buildProposalContent>;
  try {
    const draft = await generateProposalDraft({
      jobDescription,
      clientName,
      totalAmountMinor,
      currency,
    });
    title = draft.title;
    content = buildProposalContent(draft, totalAmountMinor);
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? `Couldn't generate a proposal: ${err.message}`
          : "Couldn't generate a proposal.",
    };
  }

  const { data, error } = await supabase
    .from("proposals")
    .insert({
      owner_id: user.id,
      title,
      client_name: clientName,
      client_email: clientEmail,
      content,
      currency,
      total_amount_minor: totalAmountMinor,
      source_brief: jobDescription,
    } as never)
    .select("id")
    .single();

  if (error) {
    return { status: "error", message: error.message };
  }

  redirect(`/dashboard/proposals/${data.id}/review`);
}
