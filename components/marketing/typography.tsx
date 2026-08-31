import { cn } from "@/lib/utils";

/** Small uppercase label above a section headline, set in Ink Blue. */
export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("text-sm font-medium tracking-wide text-primary uppercase", className)}>
      {children}
    </p>
  );
}

interface DisplayHeadingProps {
  as?: "h1" | "h2" | "h3";
  className?: string;
  children: React.ReactNode;
}

/** Display heading -- Inter, leaning on weight and size rather than a
 * second typeface (revised from the original display-serif direction). */
export function DisplayHeading({ as: Tag = "h2", className, children }: DisplayHeadingProps) {
  return (
    <Tag
      className={cn(
        "text-balance font-semibold tracking-tight text-foreground",
        Tag === "h1" ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Body copy, grotesque, Graphite -- readable at length, never the accent colour. */
export function BodyText({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("text-base text-pretty text-muted-foreground", className)}>{children}</p>;
}

/** Hairline rule, used instead of card shadows per the layout tokens. */
export function Rule({ className }: { className?: string }) {
  return <hr className={cn("border-t border-border", className)} />;
}
