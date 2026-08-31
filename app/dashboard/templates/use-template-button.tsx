"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { createProposalFromTemplateAction } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? "Creating…" : "Use template"}
    </Button>
  );
}

export function UseTemplateButton({ templateId }: { templateId: string }) {
  return (
    <form action={createProposalFromTemplateAction.bind(null, templateId)}>
      <SubmitButton />
    </form>
  );
}
