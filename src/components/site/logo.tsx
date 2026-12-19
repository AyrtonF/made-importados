import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logotipo tipográfico provisório (trocar pelo logo oficial em /public/logo.svg). */
export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="Made Importados, página inicial" className={cn("group inline-flex flex-col items-center leading-none", className)}>
      <span className={cn("font-display text-[28px] tracking-[0.18em] sm:text-[32px]", light ? "text-marfim" : "text-marrom")}>
        MADE
      </span>
      <span className={cn("mt-1 text-[9px] font-medium tracking-[0.55em]", light ? "text-dourado" : "text-dourado-escuro")}>
        IMPORTADOS
      </span>
    </Link>
  );
}
