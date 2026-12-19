import type { Product } from "./types";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatBRL(value: number): string {
  // Intl usa espaço não separável; normaliza para espaço comum (bom no WhatsApp).
  return brl.format(value).replace(/\u00a0/g, " ");
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Recife",
  });
}

type PromoFields = Pick<Product, "price" | "promo_price" | "promo_starts_at" | "promo_ends_at">;

/** Promoção vale se houver preço menor e a data atual estiver no período. */
export function isPromoActive(p: PromoFields, now: Date = new Date()): boolean {
  if (p.promo_price == null || Number(p.promo_price) >= Number(p.price)) return false;
  if (p.promo_starts_at && new Date(p.promo_starts_at) > now) return false;
  if (p.promo_ends_at && new Date(p.promo_ends_at) <= now) return false;
  return true;
}

export function effectivePrice(p: PromoFields, now: Date = new Date()): number {
  return isPromoActive(p, now) ? Number(p.promo_price) : Number(p.price);
}

export function discountPct(p: PromoFields): number {
  if (!isPromoActive(p)) return 0;
  return Math.round((1 - Number(p.promo_price) / Number(p.price)) * 100);
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function genderLabel(g: string): string {
  return g === "feminino" ? "Feminino" : g === "masculino" ? "Masculino" : "Unissex";
}
