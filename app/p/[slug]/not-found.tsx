export default function ProposalNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 px-4 text-center">
      <h1 className="text-xl font-semibold">Proposal not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        This link may be incorrect, or the proposal may not be published yet. Check with whoever
        sent it to you.
      </p>
    </div>
  );
}
