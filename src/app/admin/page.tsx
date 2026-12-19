"use client";

import Link from "next/link";
import { AlertTriangle, BadgeDollarSign, Boxes, PackageX, Receipt } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { withSpread } from "@/lib/pricing";
import type { Product, Settings } from "@/lib/types";
import { buildPreview } from "@/lib/usd-preview";
import { sb, useLoad } from "@/lib/admin/client";

export default function AdminHome() {
  const { data, loading } = useLoad(async () => {
    const [orders, products, settings, rate] = await Promise.all([
      sb().from("orders").select("id", { count: "exact", head: true }).eq("status", "novo"),
      sb().from("products").select("*").eq("active", true),
      sb().from("settings").select("*").eq("id", 1).single(),
      sb().from("usd_rates").select("rate").order("fetched_at", { ascending: false }).limit(1),
    ]);
    const s = settings.data as Settings;
    const list = (products.data ?? []) as Product[];
    const r = rate.data?.[0] ? withSpread(Number(rate.data[0].rate), s.usd_spread_pct) : null;
    const flagged = r ? buildPreview(list, r, s).rows.filter((x) => x.flagged).length : 0;
    return {
      newOrders: orders.count ?? 0,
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
      {loading || !data ? (
        <p className="text-muted-foreground">Carregando...</p>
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
            <Stat href="/admin/pedidos" icon={Receipt} label="Pedidos novos" value={data.newOrders} />
            <Stat href="/admin/estoque" icon={Boxes} label="Estoque baixo" value={data.low} />
            <Stat href="/admin/estoque" icon={PackageX} label="Esgotados" value={data.soldOut} />
            <Stat href="/admin/dolar" icon={BadgeDollarSign} label="Dólar" value={data.rate ? `R$ ${data.rate.toFixed(2).replace(".", ",")}` : "—"} />
          </div>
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
