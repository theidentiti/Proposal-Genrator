import { cn } from "@/lib/utils";
import { Eyebrow } from "./typography";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  /** Inverts to an Ink background with Paper text, scoped to just this
   * section (e.g. the closing CTA). See .marketing-inverted in globals.css. */
  inverted?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

/** The one layout primitive every section is built from: max-width reading
 * spine, vertical rhythm, optional dark inversion, optional eyebrow label. */
export function Section({
  id,
  eyebrow,
  inverted = false,
  className,
  innerClassName,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "marketing-theme",
        inverted && "marketing-inverted",
        "bg-background py-16 text-foreground sm:py-24",
        className,
      )}
    >
      <div className={cn("mx-auto w-full max-w-[1120px] px-6", innerClassName)}>
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        {children}
      </div>
    </section>
  );
}
