import { suggestPrice, usdVariationPct } from "./pricing";
import type { Product, AdminSettings } from "./types";

export interface PreviewRow {
  product: Product;
  variationPct: number;
  passThrough: number;
  suggested: number;
  suggestedPromo: number | null;
  flagged: boolean;
}

export function buildPreview(products: Product[], rate: number, s: AdminSettings): { rows: PreviewRow[]; missingRef: Product[] } {
  const rows: PreviewRow[] = [];
  const missingRef: Product[] = [];
  for (const p of products) {
    const usdRef = p.usd_ref == null ? null : Number(p.usd_ref);
    if (!usdRef) {
      missingRef.push(p);
      continue;
    }
    const passThrough = p.usd_pass_through ?? s.usd_pass_through_pct;
    const variationPct = usdVariationPct(usdRef, rate);
    const suggested = suggestPrice({ current: Number(p.price), usdRef, usdNow: rate, passThroughPct: passThrough, rounding: s.usd_rounding });
    const suggestedPromo =
      s.usd_apply_to_promo && p.promo_price != null
        ? suggestPrice({ current: Number(p.promo_price), usdRef, usdNow: rate, passThroughPct: passThrough, rounding: s.usd_rounding })
        : null;
    rows.push({
      product: p,
      variationPct,
      passThrough,
      suggested,
      suggestedPromo,
      flagged: Math.abs(variationPct) >= s.usd_alert_threshold_pct && suggested !== Number(p.price),
    });
  }
  return { rows, missingRef };
}
