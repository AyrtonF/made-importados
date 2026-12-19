import Link from "next/link";
import { effectivePrice } from "@/lib/format";
import type { ProductView } from "@/lib/types";
import { AddToCartButton } from "./add-to-cart";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function toCartItem(p: ProductView) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand?.name ?? null,
    volume_ml: p.volume_ml,
    image: p.images[0] ?? null,
    unitPrice: effectivePrice(p),
    stock: p.stock,
  };
}

export function ProductCard({ product, lowStock = 3 }: { product: ProductView; lowStock?: number }) {
  const soldOut = product.stock <= 0;
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/perfume/${product.slug}`} className="relative block focus-visible:outline-none">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="ring-1 ring-transparent transition group-hover:ring-dourado/60 group-focus-visible:ring-dourado"
          sizes="(min-width: 1024px) 25vw, 50vw"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-marrom px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-marfim sm:left-4 sm:top-4">
            Esgotado
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col pt-4 text-center">
        {product.brand && <p className="eyebrow text-[10px] text-dourado-escuro">{product.brand.name}</p>}
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.5em] text-sm font-medium leading-snug text-marrom sm:text-[15px]">
          <Link href={`/perfume/${product.slug}`} className="hover:text-rose">
            {product.name}
            {product.volume_ml ? <span className="text-muted-foreground"> · {product.volume_ml}ml</span> : null}
          </Link>
        </h3>
        <Price product={product} className="mt-2" />
        <p className="mt-1 h-4 text-[11px] font-medium text-[#9b4f4e]">
          {!soldOut && product.stock <= lowStock ? `Últimas ${product.stock} ${product.stock === 1 ? "unidade" : "unidades"}` : ""}
        </p>
        <div className="mt-auto pt-4">
          <AddToCartButton item={toCartItem(product)} size="sm" className="w-full" label="Adicionar" />
        </div>
      </div>
    </article>
  );
}

