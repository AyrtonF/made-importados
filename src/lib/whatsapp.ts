import { formatBRL } from "./format";
import type { OrderLine } from "./types";

export function onlyDigits(s: string): string {
  return s.replace(/\D/g, "");
}

export function whatsappLink(number: string, text?: string): string {
  const base = `https://wa.me/${onlyDigits(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function buildOrderMessage(params: {
  orderId?: number | null;
  customerName: string;
  deliveryMethod: "entrega" | "retirada";
  location?: string | null;
  notes?: string | null;
  lines: OrderLine[];
  subtotal: number;
}): string {
  const { orderId, customerName, deliveryMethod, location, notes, lines, subtotal } = params;
  const first = customerName.trim().split(/\s+/)[0];
  const ref = orderId ? ` (#${orderId})` : "";
  const items = lines
    .map((l) => {
      const vol = l.volume_ml ? ` ${l.volume_ml}ml` : "";
      const each = l.quantity > 1 ? " cada" : "";
      const promo = l.promo ? " (promo)" : "";
      return `${l.quantity}x ${l.name}${vol} — ${formatBRL(l.unit_price)}${each}${promo}`;
    })
    .join("\n");

  const parts = [
    `Olá, Made Importados! Sou ${first} e quero fazer este pedido${ref}:`,
    "",
    items,
    "",
    `Subtotal: ${formatBRL(subtotal)}`,
    deliveryMethod === "retirada" ? "Retirada: combinar local e horário" : `Entrega: ${location?.trim() || "a combinar"}`,
  ];
  if (notes?.trim()) parts.push(`Obs.: ${notes.trim()}`);
  parts.push("", "Pode confirmar a disponibilidade e a forma de pagamento?");
  return parts.join("\n");
}
