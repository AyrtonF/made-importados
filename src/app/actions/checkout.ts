"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { getCatalog, getSettings } from "@/lib/data";
import { effectivePrice } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getPublicClient, getServiceClient } from "@/lib/supabase/public";
import type { OrderLine } from "@/lib/types";
import { buildOrderMessage, whatsappLink } from "@/lib/whatsapp";

const schema = z.object({
  customerName: z.string().trim().min(2, "Digite seu nome").max(80),
  deliveryMethod: z.enum(["entrega", "retirada"]),
  location: z.string().trim().max(120).optional().default(""),
  notes: z.string().trim().max(400).optional().default(""),
  items: z
    .array(z.object({ product_id: z.string().min(1).max(64), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Sua sacola está vazia")
    .max(30),
});

export type CheckoutInput = z.input<typeof schema>;
export type CheckoutResult = { ok: true; url: string; orderId: number | null } | { ok: false; error: string };

/**
 * Identifica a conexão sem guardar o IP: create_order limita pedidos seguidos por ela.
 * Só a Cloudflare define cf-connecting-ip; no computador local não há limite.
 */
async function clientHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get("cf-connecting-ip");
  if (!ip) return {};
  let source = ip;
  if (ip.includes(":")) {
    // No IPv6 cada casa recebe um bloco /64 inteiro, então conta o bloco.
    const [head, tail] = ip.split("::");
    const left = head ? head.split(":") : [];
    const right = tail ? tail.split(":") : [];
    const zeros = Array(Math.max(8 - left.length - right.length, 0)).fill("0");
    source = [...left, ...zeros, ...right].slice(0, 4).join(":");
  }
  const hash = createHash("sha256").update(`${process.env.SUPABASE_SERVICE_ROLE_KEY}:${source}`).digest("hex");
  return { "x-client-hash": hash };
}

export async function checkout(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const data = parsed.data;
  if (data.deliveryMethod === "entrega" && !data.location) {
    return { ok: false, error: "Informe o bairro e a cidade para a entrega" };
  }

  const settings = await getSettings();
  let orderId: number | null = null;
  let lines: OrderLine[];
  let subtotal: number;

  if (isSupabaseConfigured) {
    const { data: result, error } = await (getServiceClient(await clientHeaders()) ?? getPublicClient()).rpc("create_order", {
      p_customer_name: data.customerName,
      p_delivery_method: data.deliveryMethod,
      p_location: data.location,
      p_notes: data.notes,
      p_items: data.items,
    });
    // A reserva (ou a falta de estoque) aparece na vitrine na hora
    revalidatePath("/", "layout");
    if (error) {
      // mensagens levantadas pela função (estoque, produto indisponível) são seguras para mostrar
      return { ok: false, error: error.message || "Não foi possível registrar o pedido" };
    }
    orderId = result.order_id;
    lines = (result.items as OrderLine[]).map((l) => ({ ...l, unit_price: Number(l.unit_price) }));
    subtotal = Number(result.subtotal);
  } else {
    // Modo demonstração: calcula com o catálogo de exemplo, sem gravar.
    const { products } = await getCatalog();
    lines = [];
    for (const it of data.items) {
      const p = products.find((x) => x.id === it.product_id);
      if (!p) return { ok: false, error: "Produto indisponível" };
      if (it.quantity > settings.max_qty_per_item) return { ok: false, error: `Máximo de ${settings.max_qty_per_item} unidades por produto` };
      if (p.stock < it.quantity) return { ok: false, error: `Estoque insuficiente para ${p.name}` };
      const unit = effectivePrice(p);
      lines.push({ product_id: p.id, name: p.name, volume_ml: p.volume_ml, quantity: it.quantity, unit_price: unit, promo: unit < p.price });
    }
    subtotal = lines.reduce((n, l) => n + l.unit_price * l.quantity, 0);
  }

  const text = buildOrderMessage({
    orderId,
    customerName: data.customerName,
    deliveryMethod: data.deliveryMethod,
    location: data.location,
    notes: data.notes,
    lines,
    subtotal,
  });
  return { ok: true, url: whatsappLink(settings.whatsapp_number, text), orderId };
}
