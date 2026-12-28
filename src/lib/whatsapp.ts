import { formatBRL } from "./format";
import type { OrderLine, Product } from "./types";

export function onlyDigits(s: string): string {
  return s.replace(/\D/g, "");
}

export function whatsappLink(number: string, text?: string): string {
  const base = `https://wa.me/${onlyDigits(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Rodapé e página Sobre: contato sem produto específico. */
export const CONTACT_MESSAGE = "Olá, Made Importados! Vim pelo site e gostaria de um atendimento.";

type ProductRef = Pick<Product, "name" | "volume_ml">;
const productLabel = (p: ProductRef) => `${p.name}${p.volume_ml ? ` ${p.volume_ml}ml` : ""}`;

/** Botão "Tirar dúvida": termina em aberto para o cliente completar com a pergunta. */
export function buildQuestionMessage(product: ProductRef, price: number): string {
  return `Olá, Made Importados! Estou vendo o ${productLabel(product)} (${formatBRL(price)}) no site e tenho uma dúvida sobre ele: `;
}

/** Botão "Avise-me", que só aparece com o produto esgotado. */
export function buildRestockMessage(product: ProductRef): string {
  return `Olá, Made Importados! Vi no site que o ${productLabel(product)} está esgotado. Pode me avisar por aqui quando ele voltar ao estoque?`;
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
