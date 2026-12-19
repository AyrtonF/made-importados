import type { Rounding } from "./types";

/** Arredonda um preço conforme a regra da loja. */
export function roundPrice(value: number, rule: Rounding): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (rule) {
    case "integer":
      return Math.round(value);
    case "ending90": {
      // final ,90 mais próximo: 311,67 -> 311,90 ; 311,20 -> 310,90
      const candidate = Math.floor(value) + 0.9;
      const below = candidate - 1;
      const pick = Math.abs(value - candidate) <= Math.abs(value - below) ? candidate : below;
      return Math.max(0.9, Number(pick.toFixed(2)));
    }
    default:
      return Number(value.toFixed(2));
  }
}

/**
 * Preço sugerido pelo dólar.
 * novo = arred( atual × [1 + r × (hoje / ref − 1)] )
 * r = repasse (0–1): quanto do preço acompanha o dólar.
 */
export function suggestPrice(params: {
  current: number;
  usdRef: number;
  usdNow: number;
  passThroughPct: number;
  rounding: Rounding;
}): number {
  const { current, usdRef, usdNow, passThroughPct, rounding } = params;
  if (!usdRef || usdRef <= 0 || !usdNow || usdNow <= 0) return current;
  const r = Math.min(Math.max(passThroughPct, 0), 100) / 100;
  const factor = 1 + r * (usdNow / usdRef - 1);
  return roundPrice(current * factor, rounding);
}

/** Variação percentual do dólar desde a referência. */
export function usdVariationPct(usdRef: number | null, usdNow: number): number {
  if (!usdRef || usdRef <= 0) return 0;
  return (usdNow / usdRef - 1) * 100;
}

/** Cotação efetiva com spread (ex.: a dona paga 2% acima do comercial). */
export function withSpread(rate: number, spreadPct: number): number {
  return Number((rate * (1 + (spreadPct || 0) / 100)).toFixed(4));
}
