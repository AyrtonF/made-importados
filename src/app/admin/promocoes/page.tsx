"use client";

import { useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { formatBRL, isPromoActive } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

/** Igual à função apply_bulk_promo do banco: arredonda para baixo no final ,90. */
function promoPrice(price: number, percent: number) {
  const x = price * (1 - percent / 100);
  const r = Math.floor(x) + 0.9 > x ? Math.floor(x) - 0.1 : Math.floor(x) + 0.9;
  return Math.max(0.9, Math.round(r * 100) / 100);
}

function promoState(p: Product): "ativa" | "agendada" | "vencida" | null {
  if (p.promo_price == null) return null;
  if (isPromoActive(p)) return "ativa";
  if (p.promo_starts_at && new Date(p.promo_starts_at) > new Date()) return "agendada";
  return "vencida";
}

export default function PromocoesPage() {
  const { data, loading, reload } = useLoad(async () => {
    const [p, c] = await Promise.all([
      sb().from("products").select("*").order("name"),
      sb().from("categories").select("*").order("sort_order"),
    ]);
    if (p.error) throw p.error;
    return { products: (p.data as Product[]).map((x) => ({ ...x, price: Number(x.price), promo_price: x.promo_price == null ? null : Number(x.promo_price) })), categories: c.data as Category[] };
  });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pct, setPct] = useState("10");
  const [starts, setStarts] = useState("");
  const [ends, setEnds] = useState("");
  const [busy, setBusy] = useState(false);
  const [cat, setCat] = useState<string>("");

  const products = useMemo(() => (data?.products ?? []).filter((p) => !cat || p.category_id === cat), [data, cat]);
  const withPromo = (data?.products ?? []).filter((p) => promoState(p));

  const toggle = (id: string) => setSelected((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  const apply = async () => {
    const percent = Number(pct.replace(",", "."));
    if (!(percent > 0 && percent < 90)) return toast.error("Desconto entre 1% e 89%");
    if (selected.size === 0) return toast.error("Selecione os produtos");
    setBusy(true);
    const { data: count, error } = await sb().rpc("apply_bulk_promo", {
      p_product_ids: [...selected],
      p_percent: percent,
      p_starts: starts ? new Date(starts).toISOString() : null,
      p_ends: ends ? new Date(ends).toISOString() : null,
    });
    setBusy(false);
    if (error) return toast.error(errorMessage(error));
    setSelected(new Set());
    await publish(`Promoção aplicada em ${count} produtos`);
    reload();
  };

  const endPromo = async (ids: string[]) => {
    const { error } = await sb().from("products").update({ promo_price: null, promo_starts_at: null, promo_ends_at: null }).in("id", ids);
    if (error) return toast.error(errorMessage(error));
    await publish(ids.length > 1 ? "Promoções encerradas" : "Promoção encerrada");
    reload();
  };

  const expired = withPromo.filter((p) => promoState(p) === "vencida");

  return (
    <>
      <PageHeader title="Promoções" description="Promoções somem da vitrine sozinhas na data de término." />

      <Panel className="mb-8 p-5 sm:p-6">
        <h2 className="mb-4 font-medium">Em promoção ({withPromo.length})</h2>
        {loading && !data ? <p className="text-sm text-muted-foreground">Carregando...</p> : withPromo.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum produto com promoção.</p>
        ) : (
          <div className="divide-y divide-border">
            {withPromo.map((p) => {
              const st = promoState(p)!;
              return (
                <div key={p.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                  <span className="min-w-0 basis-full font-medium sm:flex-1 sm:truncate">{p.name}</span>
                  <span className="text-muted-foreground line-through">{formatBRL(p.price)}</span>
                  <span className="font-medium">{formatBRL(p.promo_price!)}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs", st === "ativa" ? "bg-green-100 text-green-800" : st === "agendada" ? "bg-dourado/20 text-dourado-escuro" : "bg-muted text-muted-foreground")}>
                    {st}{p.promo_ends_at ? ` até ${new Date(p.promo_ends_at).toLocaleDateString("pt-BR")}` : ""}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => endPromo([p.id])}><X className="size-4" /> Encerrar</Button>
                </div>
              );
            })}
          </div>
        )}
        {expired.length > 0 && (
          <Button variant="outline" size="sm" className="mt-3" onClick={() => endPromo(expired.map((p) => p.id))}>
            Limpar {expired.length} vencidas
          </Button>
        )}
      </Panel>

      <Panel className="p-5 sm:p-6">
        <h2 className="font-medium">Criar promoção em lote</h2>
        <p className="mb-5 text-sm text-muted-foreground">Desconto em % sobre o preço cheio dos produtos selecionados. Substitui promoções existentes desses produtos.</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2"><Label>Desconto (%)</Label><Input inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} /></div>
          <div className="space-y-2"><Label>Começa (opcional)</Label><Input type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} /></div>
          <div className="space-y-2"><Label>Termina (opcional)</Label><Input type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} /></div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button onClick={() => setCat("")} className={cn("h-8 rounded-full border px-3 text-xs", !cat ? "border-marrom bg-marrom text-marfim" : "border-input")}>Todas</button>
          {data?.categories.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={cn("h-8 rounded-full border px-3 text-xs", cat === c.id ? "border-marrom bg-marrom text-marfim" : "border-input")}>{c.name}</button>
          ))}
          <Button variant="link" size="sm" onClick={() => setSelected(new Set(products.map((p) => p.id)))}>Selecionar todos</Button>
          {selected.size > 0 && <Button variant="link" size="sm" onClick={() => setSelected(new Set())}>Limpar seleção</Button>}
        </div>

        <div className="mt-3 max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border">
          {products.map((p) => {
            const percent = Number(pct.replace(",", ".")) || 0;
            return (
              <label key={p.id} className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm hover:bg-rose-nevoa/40">
                <Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggle(p.id)} />
                <span className="flex min-w-0 flex-1 flex-col sm:contents">
                  <span className="min-w-0 sm:flex-1 sm:truncate">{p.name}</span>
                  <span className="flex gap-3 sm:contents">
                    <span className="text-muted-foreground">{formatBRL(p.price)}</span>
                    {selected.has(p.id) && <span className="font-medium">→ {formatBRL(promoPrice(p.price, percent))}</span>}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end">
          <Button className="rounded-full" disabled={busy || selected.size === 0} onClick={apply}>
            {busy && <Loader2 className="size-4 animate-spin" />} Aplicar em {selected.size} {selected.size === 1 ? "produto" : "produtos"}
          </Button>
        </div>
      </Panel>
    </>
  );
}
