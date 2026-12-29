import { cn } from "@/lib/utils";

/** Filete dourado com estrela de oito pontas no centro. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 text-dourado", className)} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-dourado sm:w-24" />
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0l2.6 6.3L21 3l-3.3 6.4L24 12l-6.3 2.6L21 21l-6.4-3.3L12 24l-2.6-6.3L3 21l3.3-6.4L0 12l6.3-2.6L3 3l6.4 3.3z" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-dourado sm:w-24" />
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  className,
  light = false,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  className?: string;
  light?: boolean;
  /** "h1" no título principal da página. */
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("text-center", className)}>
      {eyebrow && <p className={cn("eyebrow mb-3", light ? "text-dourado" : "text-dourado-escuro")}>{eyebrow}</p>}
      <Heading className={cn("font-display text-3xl sm:text-4xl", light ? "text-marfim" : "text-marrom")}>{title}</Heading>
      <Ornament className="mt-4" />
    </div>
  );
}
