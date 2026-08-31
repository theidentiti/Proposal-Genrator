// Display headlines now use Inter (the same grotesque as body copy) rather
// than a separate display serif -- revised alongside the Aave-inspired
// direction change, see CLAUDE-LANDING.md's Design tokens note. Inter and
// the tabular mono are already loaded app-wide by the root layout.
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing-theme flex flex-1 flex-col bg-background text-foreground">
      {children}
    </div>
  );
}
