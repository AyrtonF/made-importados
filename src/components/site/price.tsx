import { discountPct, effectivePrice, formatBRL, isPromoActive } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Price({ product, size = "md", className }: { product: Product; size?: "md" | "lg"; className?: string }) {
  const promo = isPromoActive(product);
  const price = effectivePrice(product);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      {promo && (
        <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-xs")}>
          {formatBRL(product.price)}
        </span>
      )}
      <span className={cn("font-semibold text-marrom", size === "lg" ? "text-3xl" : "text-base")}>{formatBRL(price)}</span>
      {promo && size === "lg" && (
        <span className="rounded-full bg-rose/15 px-2 py-0.5 text-xs font-medium text-[#9b4f4e]">−{discountPct(product)}%</span>
      )}
    </div>
  );
}
