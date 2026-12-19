import { sb } from "@/lib/admin/client";
import type { Order } from "@/lib/types";

export type Sale = Pick<Order, "id" | "items" | "subtotal"> & { confirmed_at: string };

/** Dia (AAAA-MM-DD) no fuso de Recife. */
export function recifeDay(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: "America/Recife" });
}

/** Recife fica em UTC-3 o ano todo (sem horário de verão). */
export const startOfDay = (day: string) => new Date(`${day}T00:00:00-03:00`);
export const monthStart = (month: string) => startOfDay(`${month}-01`);

/** "2026-12" + 1 = "2027-01" */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

/** Vendas concluídas no período, em páginas (o Supabase devolve no máximo 1000 linhas por vez). */
export async function fetchSales(from: Date, to?: Date): Promise<Sale[]> {
  const PAGE = 1000;
  const all: Sale[] = [];
  for (;;) {
    let q = sb()
      .from("orders")
      .select("id,items,subtotal,confirmed_at")
      .eq("status", "confirmado")
      .gte("confirmed_at", from.toISOString());
    if (to) q = q.lt("confirmed_at", to.toISOString());
    const { data, error } = await q.order("id").range(all.length, all.length + PAGE - 1);
    if (error) throw error;
    all.push(...(data as Sale[]));
    if (data.length < PAGE) return all;
  }
}

export function sumSales(sales: Sale[]) {
  return { total: sales.reduce((n, o) => n + Number(o.subtotal), 0), count: sales.length };
}
