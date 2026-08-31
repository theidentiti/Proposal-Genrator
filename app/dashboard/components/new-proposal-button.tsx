import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NewProposalButton() {
  return (
    <Button nativeButton={false} render={<Link href="/dashboard/proposals/new">New proposal</Link>} />
  );
}
