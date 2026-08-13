import { Button } from "@/components/ui/button";
import { createProposalAction } from "../actions";

export function NewProposalButton() {
  return (
    <form action={createProposalAction}>
      <Button type="submit">New proposal</Button>
    </form>
  );
}
