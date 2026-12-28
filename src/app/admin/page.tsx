"use client";

import Link from "next/link";
import { AlertTriangle, BadgeDollarSign, Boxes, PackageX, Receipt, Wallet } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { withSpread } from "@/lib/pricing";
import type { Product, AdminSettings } from "@/lib/types";
import { buildPreview } from "@/lib/usd-preview";
import { errorMessage, sb, useLoad } from "@/lib/admin/client";
import { fetchSales, monthStart, recifeDay, startOfDay, sumSales } from "@/lib/admin/cash";
import { formatBRL } from "@/lib/format";

export default function AdminHome() {
  const { data, loading, error } = useLoad(async () => {
    const now = new Date();
    const today = startOfDay(recifeDay(now));
    const week = new Date(today.getTime() - 6 * 86_400_000);
    const month = monthStart(recifeDay(now).slice(0, 7));
    const [pending, sales, products, settings, rate] = await Promise.all([
      sb().from("orders").select("subtotal,expires_at").eq("status", "novo"),
      fetchSales(week < month ? week : month),
      sb().from("products").select("*").eq("active", true),
      sb().from("settings").select("*").eq("id", 1).single(),
      sb().from("usd_rates").select("rate").order("fetched_at", { ascending: false }).limit(1),
    ]);
    const failed = pending.error ?? products.error ?? settings.error;
    if (failed) throw new Error(errorMessage(failed));
    const open = (pending.data ?? []).filter((o) => o.expires_at && new Date(o.expires_at) > now);
    const since = (d: Date) => sumSales(sales.filter((o) => new Date(o.confirmed_at) >= d));
    const s = settings.data as AdminSettings;
    const list = (products.data ?? []) as Product[];
    const r = rate.data?.[0] ? withSpread(Number(rate.data[0].rate), s.usd_spread_pct) : null;
    const flagged = r ? buildPreview(list, r, s).rows.filter((x) => x.flagged).length : 0;
    return {
      newOrders: open.length,
      openTotal: open.reduce((n, o) => n + Number(o.subtotal), 0),
      expired: (pending.data ?? []).length - open.length,
      cash: [
        { label: "Hoje", ...since(today) },
        { label: "Últimos 7 dias", ...since(week) },
        { label: "Este mês", ...since(month) },
      ],
      low: list.filter((p) => p.stock > 0 && p.stock <= s.low_stock_threshold).length,
      soldOut: list.filter((p) => p.stock === 0).length,
      total: list.length,
      rate: r,
      flagged: s.usd_dismissed_rate != null && Number(s.usd_dismissed_rate) === r ? 0 : flagged,
    };
  });

  return (
    <>
      <PageHeader title="Olá!" description="Resumo da loja agora." />
      {error && <p className="mb-4 text-destructive">{error}</p>}
      {!data ? (
        loading && <p className="text-muted-foreground">Carregando...</p>
      ) : (
        <>
          {data.flagged > 0 && (
            <Link href="/admin/dolar" className="mb-6 flex items-start gap-3 rounded-xl border border-dourado bg-dourado/10 p-4 text-sm hover:bg-dourado/15">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-dourado-escuro" />
              <span>
                Os preços podem ser atualizados de acordo com o dólar (R$ {data.rate?.toFixed(4).replace(".", ",")}).{" "}
                <strong>{data.flagged} {data.flagged === 1 ? "produto" : "produtos"}</strong> com variação acima do limite. Ver prévia →
              </span>
            </Link>
          )}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat href="/admin/pedidos" icon={Receipt} label="Pedidos aguardando" value={data.newOrders} />
            <Stat href="/admin/estoque" icon={Boxes} label="Estoque baixo" value={data.low} />
            <Stat href="/admin/estoque" icon={PackageX} label="Esgotados" value={data.soldOut} />
            <Stat href="/admin/dolar" icon={BadgeDollarSign} label="Dólar" value={data.rate ? `R$ ${data.rate.toFixed(2).replace(".", ",")}` : "—"} />
          </div>
          <Panel className="mt-6 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-medium"><Wallet className="size-5 text-dourado-escuro" /> Caixa</h2>
              <Link href="/admin/caixa" className="text-sm text-dourado-escuro hover:underline">Ver detalhes →</Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {data.cash.map((c) => (
                <div key={c.label}>
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <p className="text-2xl font-semibold">{formatBRL(c.total)}</p>
                  <p className="text-xs text-muted-foreground">{c.count} {c.count === 1 ? "venda" : "vendas"}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-border pt-4 text-sm">
              <Link href="/admin/pedidos" className="hover:underline">
                Reservas abertas: <strong>{data.newOrders} {data.newOrders === 1 ? "pedido" : "pedidos"}, {formatBRL(data.openTotal)}</strong>
                {data.expired > 0 && <span className="text-destructive"> · {data.expired} {data.expired === 1 ? "expirado" : "expirados"} sem resposta</span>}
              </Link>
            </p>
          </Panel>
          <p className="mt-6 text-sm text-muted-foreground">{data.total} produtos visíveis na vitrine.</p>
        </>
      )}
    </>
  );
}

function Stat({ href, icon: Icon, label, value }: { href: string; icon: React.ComponentType<{ className?: string }>; label: string; value: number | string }) {
  return (
    <Link href={href}>
      <Panel className="p-4 transition-colors hover:border-dourado sm:p-5">
        <Icon className="size-5 text-dourado-escuro" />
        <p className="mt-3 text-2xl font-semibold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </Panel>
    </Link>
  );
}
