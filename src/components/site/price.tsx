import { discountPct, effectivePrice, formatBRL, isPromoActive } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

function DiscountPill({ pct, size }: { pct: number; size: "md" | "lg" }) {
  return (
    <span
      className={cn("rounded-full bg-rose font-semibold text-white", size === "lg" ? "px-2.5 py-0.5 text-xs" : "px-1.5 text-[10px] leading-4")}
      aria-label={`${pct}% de desconto`}
    >
      −{pct}%
    </span>
  );
}

/**
 * md (cards): linha de cima com preço riscado + desconto (reservada mesmo sem
 * promoção, para os preços ficarem alinhados), linha de baixo com o preço final.
 * lg (página do produto): tudo numa linha.
 */
export function Price({ product, size = "md", className }: { product: Product; size?: "md" | "lg"; className?: string }) {
  const promo = isPromoActive(product);
  const price = effectivePrice(product);

  if (size === "md") {
    return (
      <div className={cn("flex flex-col items-center", className)}>
        <div className="flex h-4 items-center gap-1.5">
          {promo && (
            <>
              <span className="text-xs text-muted-foreground line-through">{formatBRL(product.price)}</span>
              <DiscountPill pct={discountPct(product)} size="md" />
            </>
          )}
        </div>
        <span className="mt-0.5 text-base font-semibold text-marrom">{formatBRL(price)}</span>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-0.5", className)}>
      {promo && <span className="text-base text-muted-foreground line-through">{formatBRL(product.price)}</span>}
      <span className="text-3xl font-semibold text-marrom">{formatBRL(price)}</span>
      {promo && <DiscountPill pct={discountPct(product)} size="lg" />}
    </div>
  );
}
