import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GenerateProposalForm } from "./generate-proposal-form";

export default async function NewProposalPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">New proposal</h1>
        <p className="text-sm text-muted-foreground">
          Paste the job description. We&apos;ll write the proposal for you.
        </p>
      </div>
      <GenerateProposalForm />
    </div>
  );
}
