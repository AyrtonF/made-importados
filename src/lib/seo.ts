import { effectivePrice, isPromoActive } from "./format";
import { SITE_URL } from "./site";
import type { ProductView } from "./types";

export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).href;

/** Nome como as pessoas pesquisam: "Lattafa Khamrah 100ml". */
export function productSearchName(p: ProductView): string {
  const brand = p.brand?.name;
  const name = brand && !p.name.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${p.name}` : p.name;
  return p.volume_ml && !/\d\s*ml\b/i.test(name) ? `${name} ${p.volume_ml}ml` : name;
}

/** Corta em palavra inteira, no tamanho que o Google costuma mostrar. */
export function clip(text: string, max = 155): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s.,;:]+$/, "")}…`;
}

export function productDescription(p: ProductView): string {
  return clip(p.description) || `${productSearchName(p)}: veja o preço e peça pelo WhatsApp.`;
}

/** Preço e estoque no formato que o Google lê. Só entram dados que estão na página. */
export function productJsonLd(p: ProductView) {
  const url = absoluteUrl(`/perfume/${p.slug}`);
  const price = effectivePrice(p);
  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Perfumes", item: absoluteUrl("/perfumes") },
      { "@type": "ListItem", position: 2, name: productSearchName(p), item: url },
    ],
  };
  // Sem foto ou sem preço o Google recusa a ficha do produto.
  if (p.images.length === 0 || !(price > 0)) return { "@context": "https://schema.org", ...breadcrumb };
  const product = {
    "@type": "Product",
    name: productSearchName(p),
    description: productDescription(p),
    image: p.images.map(absoluteUrl),
    url,
    ...(p.brand && { brand: { "@type": "Brand", name: p.brand.name } }),
    ...(p.volume_ml && { size: `${p.volume_ml} ml` }),
    offers: {
      "@type": "Offer",
      url,
      price: price.toFixed(2),
      priceCurrency: "BRL",
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      ...(isPromoActive(p) && p.promo_ends_at && { priceValidUntil: new Date(p.promo_ends_at).toISOString() }),
    },
  };
  return { "@context": "https://schema.org", "@graph": [product, breadcrumb] };
}
