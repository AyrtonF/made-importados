"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw, RotateCcw, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { refreshUsdRate } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { formatBRL, formatDate } from "@/lib/format";
import { withSpread } from "@/lib/pricing";
import { fetchAwesome } from "@/lib/usd-awesome";
import type { PriceAdjustment, Product, AdminSettings, UsdRate } from "@/lib/types";
import { buildPreview } from "@/lib/usd-preview";
import { cn } from "@/lib/utils";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

const pct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(2).replace(".", ",")}%`;
const brlRate = (v: number) => `R$ ${v.toFixed(4).replace(".", ",")}`;

export default function DolarPage() {
  const { data, loading, reload } = useLoad(async () => {
    const [rates, products, settings, adjustments] = await Promise.all([
      sb().from("usd_rates").select("*").order("fetched_at", { ascending: false }).limit(60),
      sb().from("products").select("*").order("name"),
      sb().from("settings").select("*").eq("id", 1).single(),
      sb().from("price_adjustments").select("*").order("created_at", { ascending: false }).limit(10),
    ]);
    if (products.error) throw products.error;
    return {
      rates: ((rates.data ?? []) as UsdRate[]).map((r) => ({ ...r, rate: Number(r.rate) })),
      products: (products.data as Product[]).map((p) => ({ ...p, price: Number(p.price), promo_price: p.promo_price == null ? null : Number(p.promo_price) })),
      settings: settings.data as AdminSettings,
      adjustments: (adjustments.data ?? []) as PriceAdjustment[],
    };
  });

  const [refreshing, setRefreshing] = useState(false);
  const [onlyFlagged, setOnlyFlagged] = useState(true);
  const [picked, setSelected] = useState<Set<string> | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [applying, setApplying] = useState(false);

  const latest = data?.rates[0];
  const rate = latest && data ? withSpread(latest.rate, data.settings.usd_spread_pct) : 0;
  const preview = useMemo(() => (data && rate ? buildPreview(data.products, rate, data.settings) : null), [data, rate]);
  const rows = useMemo(() => (preview?.rows ?? []).filter((r) => !onlyFlagged || r.flagged), [preview, onlyFlagged]);
  const flaggedCount = preview?.rows.filter((r) => r.flagged).length ?? 0;
  const dismissed = data?.settings.usd_dismissed_rate != null && Number(data.settings.usd_dismissed_rate) === rate;

  // seleção padrão: todos os sinalizados
  const selected = useMemo(
    () => picked ?? new Set((preview?.rows ?? []).filter((r) => r.flagged).map((r) => r.product.id)),
    [picked, preview],
  );
  const resetAndReload = () => {
    setSelected(null);
    setEdits({});
    reload();
  };

  const refresh = async () => {
    setRefreshing(true);
    let newRate: number;
    try {
      const q = await fetchAwesome();
      const { error } = await sb().from("usd_rates").insert({ rate: q.rate, source: q.source });
      if (error) throw error;
      newRate = q.rate;
    } catch {
      // Sem a AwesomeAPI no navegador, o servidor tenta as reservas.
      const res = await refreshUsdRate().catch(() => ({ ok: false as const, error: "Não foi possível buscar a cotação" }));
      if (!res.ok) {
        setRefreshing(false);
        return toast.error(res.error);
      }
      newRate = res.rate;
    }
    setRefreshing(false);
    toast.success(`Dólar atualizado: ${brlRate(newRate)}`);
    resetAndReload();
  };

  const allSelected = rows.every((r) => selected.has(r.product.id));
  const toggleAll = (v: boolean | "indeterminate") => setSelected(v ? new Set(rows.map((r) => r.product.id)) : new Set());
  const toggleOne = (id: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    setSelected(next);
  };
  const editPrice = (id: string, value: string) => {
    setEdits((x) => ({ ...x, [id]: value }));
    setSelected(new Set(selected).add(id));
  };

  const finalPrice = (id: string, suggested: number) => {
    const raw = edits[id];
    if (raw == null) return suggested;
    const v = Number(raw.replace(",", "."));
    return Number.isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : suggested;
  };

  const apply = async (ids: string[]) => {
    if (!preview || ids.length === 0) return;
    const items = preview.rows
      .filter((r) => ids.includes(r.product.id))
      .map((r) => ({
        product_id: r.product.id,
        new_price: finalPrice(r.product.id, r.suggested),
        ...(r.suggestedPromo != null ? { new_promo: r.suggestedPromo } : {}),
      }));
    const bad = items.find((i) => {
      const r = preview.rows.find((x) => x.product.id === i.product_id)!;
      return r.suggestedPromo == null && r.product.promo_price != null && r.product.promo_price >= i.new_price;
    });
    if (bad) return toast.error("Há produto com preço promocional maior ou igual ao novo preço. Ajuste a promoção ou ligue o reajuste em promoções.");
    setApplying(true);
    const { error } = await sb().rpc("apply_price_adjustment", { p_rate: rate, p_items: items });
    setApplying(false);
    if (error) return toast.error(errorMessage(error));
    await publish(`Preços de ${items.length} ${items.length === 1 ? "produto atualizados" : "produtos atualizados"}`);
    resetAndReload();
  };

  const dismiss = async () => {
    const { error } = await sb().from("settings").update({ usd_dismissed_rate: rate }).eq("id", 1);
    if (error) return toast.error(errorMessage(error));
    toast.success("Aviso ignorado até a próxima mudança de cotação");
    reload();
  };

  const setRefForMissing = async () => {
    if (!preview?.missingRef.length) return;
    const { error } = await sb().from("products").update({ usd_ref: rate }).in("id", preview.missingRef.map((p) => p.id));
    if (error) return toast.error(errorMessage(error));
    toast.success("Dólar de referência definido");
    reload();
  };

  const revert = async (id: number) => {
    const { error } = await sb().rpc("revert_price_adjustment", { p_id: id });
    if (error) return toast.error(errorMessage(error));
    await publish("Reajuste desfeito");
    resetAndReload();
  };

  if (loading && !data) return <p className="text-muted-foreground">Carregando...</p>;
  if (!data) return null;

  const prev = data.rates.find((r) => new Date(r.fetched_at).toDateString() !== new Date(latest?.fetched_at ?? 0).toDateString());
  const dayChange = latest && prev ? (latest.rate / prev.rate - 1) * 100 : null;
  const lastAdj = data.adjustments.find((a) => !a.reverted_at);

  return (
    <div className="space-y-6 pb-28">
      <PageHeader
        title="Dólar"
        description="Prévia de reajuste dos preços conforme a cotação. Nada muda na vitrine sem você aplicar."
        actions={
          <Button variant="outline" className="rounded-full" onClick={refresh} disabled={refreshing}>
            {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} Atualizar cotação
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Panel className="p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Dólar comercial (USD → BRL)</p>
          {latest ? (
            <>
              <p className="mt-1 text-4xl font-semibold tracking-tight">{brlRate(latest.rate)}</p>
              {dayChange != null && (
                <p className={cn("mt-1 inline-flex items-center gap-1 text-sm", dayChange >= 0 ? "text-[#9b4f4e]" : "text-green-700")}>
                  {dayChange >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />} {pct(dayChange)} desde a leitura anterior
                </p>
              )}
              <p className="mt-3 text-xs text-muted-foreground">
                {formatDate(latest.fetched_at)} · fonte {latest.source === "awesomeapi" ? "AwesomeAPI" : "Banco Central (PTAX)"}
              </p>
              {data.settings.usd_spread_pct > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">Com spread de {data.settings.usd_spread_pct}%: {brlRate(rate)}</p>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm">Nenhuma cotação ainda. Clique em “Atualizar cotação”.</p>
          )}
        </Panel>
        <Panel className="p-5 sm:p-6">
          <p className="mb-3 text-sm text-muted-foreground">Últimas leituras</p>
          <Sparkline values={[...data.rates].reverse().map((r) => r.rate)} />
        </Panel>
      </div>

      {latest && flaggedCount > 0 && !dismissed && (
        <div className="flex flex-col gap-3 rounded-xl border border-dourado bg-dourado/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-dourado-escuro" />
            <span>
              Os preços podem ser atualizados: o dólar está em <strong>{brlRate(rate)}</strong> e {flaggedCount}{" "}
              {flaggedCount === 1 ? "produto variou" : "produtos variaram"} {data.settings.usd_alert_threshold_pct}% ou mais desde o último reajuste.
            </span>
          </p>
          <Button variant="ghost" size="sm" onClick={dismiss}>Ignorar este aviso</Button>
        </div>
      )}

      {preview && preview.missingRef.length > 0 && (
        <Panel className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span>{preview.missingRef.length} {preview.missingRef.length === 1 ? "produto não tem" : "produtos não têm"} dólar de referência e ficam fora da prévia.</span>
          <Button size="sm" variant="outline" onClick={setRefForMissing}>Usar {brlRate(rate)} como referência</Button>
        </Panel>
      )}

      {preview && (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
            <h2 className="font-medium">Prévia dos preços</h2>
            <label className="flex items-center gap-2 text-sm">
              Só os que passaram do limite ({flaggedCount})
              <Switch checked={onlyFlagged} onCheckedChange={setOnlyFlagged} />
            </label>
          </div>
          {rows.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              {onlyFlagged ? "Nenhum produto passou do limite de variação. Desligue o filtro para ver todos." : "Nenhum produto com dólar de referência."}
            </p>
          ) : (
            <>
            {/* Celular: um cartão por produto, com o nome sempre junto do preço novo */}
            <div className="md:hidden">
              <label className="flex items-center gap-3 border-b border-border bg-rose-nevoa/50 px-4 py-3 text-sm">
                <Checkbox checked={allSelected} onCheckedChange={toggleAll} /> Selecionar todos
              </label>
              <ul className="divide-y divide-border">
                {rows.map((r) => {
                  const id = r.product.id;
                  const diff = finalPrice(id, r.suggested) - r.product.price;
                  return (
                    <li key={id} className={cn("p-4 text-sm", selected.has(id) && "bg-dourado/5")}>
                      <label className="flex items-start gap-3">
                        <Checkbox className="mt-0.5" checked={selected.has(id)} onCheckedChange={(v) => toggleOne(id, v === true)} />
                        <span className="min-w-0 flex-1 font-medium">{r.product.name}</span>
                        <span className={cn("shrink-0 tabular-nums", r.variationPct > 0 ? "text-[#9b4f4e]" : "text-green-700")}>{pct(r.variationPct)}</span>
                      </label>
                      <p className="mt-1 pl-7 text-xs text-muted-foreground">
                        dólar ref. {brlRate(Number(r.product.usd_ref))} · repasse {r.passThrough}%{r.suggestedPromo != null ? ` · promo → ${formatBRL(r.suggestedPromo)}` : ""}
                      </p>
                      <div className="mt-3 flex items-end justify-between gap-3 pl-7">
                        <div>
                          <p className="text-xs text-muted-foreground">Preço atual</p>
                          <p className="mt-1 tabular-nums">{formatBRL(r.product.price)}</p>
                          <DiffLabel diff={diff} className="text-xs" />
                        </div>
                        <div>
                          <p className="mb-1 text-right text-xs text-muted-foreground">Novo preço</p>
                          <Input
                            inputMode="decimal"
                            aria-label={`Novo preço de ${r.product.name}`}
                            className="h-11 w-28 text-right tabular-nums"
                            value={edits[id] ?? r.suggested.toFixed(2).replace(".", ",")}
                            onChange={(e) => editPrice(id, e.target.value)}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[680px] text-sm">
                <thead className="bg-rose-nevoa/50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="w-10 p-3">
                      <Checkbox
                        aria-label="Selecionar todos"
                        checked={allSelected}
                        onCheckedChange={toggleAll}
                      />
                    </th>
                    <th className="p-3">Produto</th>
                    <th className="p-3 text-right">Dólar ref.</th>
                    <th className="p-3 text-right">Variação</th>
                    <th className="p-3 text-right">Preço atual</th>
                    <th className="p-3 text-right">Novo preço</th>
                    <th className="p-3 text-right">Diferença</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => {
                    const id = r.product.id;
                    const final = finalPrice(id, r.suggested);
                    const diff = final - r.product.price;
                    return (
                      <tr key={id} className={cn(selected.has(id) && "bg-dourado/5")}>
                        <td className="p-3">
                          <Checkbox
                            aria-label={`Selecionar ${r.product.name}`}
                            checked={selected.has(id)}
                            onCheckedChange={(v) => toggleOne(id, v === true)}
                          />
                        </td>
                        <td className="p-3">
                          <p className="font-medium">{r.product.name}</p>
                          <p className="text-xs text-muted-foreground">repasse {r.passThrough}%{r.suggestedPromo != null ? ` · promo → ${formatBRL(r.suggestedPromo)}` : ""}</p>
                        </td>
                        <td className="p-3 text-right tabular-nums">{brlRate(Number(r.product.usd_ref))}</td>
                        <td className={cn("p-3 text-right tabular-nums", r.variationPct > 0 ? "text-[#9b4f4e]" : "text-green-700")}>{pct(r.variationPct)}</td>
                        <td className="p-3 text-right tabular-nums">{formatBRL(r.product.price)}</td>
                        <td className="p-3 text-right">
                          <Input
                            inputMode="decimal"
                            aria-label={`Novo preço de ${r.product.name}`}
                            className="ml-auto h-9 w-28 text-right tabular-nums"
                            value={edits[id] ?? r.suggested.toFixed(2).replace(".", ",")}
                            onChange={(e) => editPrice(id, e.target.value)}
                          />
                        </td>
                        <td className="p-3 text-right"><DiffLabel diff={diff} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </Panel>
      )}

      {data.adjustments.length > 0 && (
        <Panel className="p-5 sm:p-6">
          <h2 className="mb-3 font-medium">Reajustes aplicados</h2>
          <div className="divide-y divide-border text-sm">
            {data.adjustments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  {formatDate(a.created_at)} · {a.items.length} {a.items.length === 1 ? "produto" : "produtos"} · dólar {brlRate(Number(a.rate))}
                  {a.reverted_at && <span className="ml-2 text-muted-foreground">(desfeito)</span>}
                </span>
                {lastAdj?.id === a.id && (
                  <ConfirmButton size="sm" title="Desfazer este reajuste?" description="Os preços, promoções e dólar de referência voltam ao que eram antes dele. Edições feitas depois nesses produtos serão sobrescritas." onConfirm={() => revert(a.id)}>
                    <RotateCcw className="size-4" /> Desfazer
                  </ConfirmButton>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {preview && preview.rows.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 backdrop-blur lg:left-[250px]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-10">
            <span className="text-sm">{selected.size} selecionado{selected.size === 1 ? "" : "s"}</span>
            <div className="flex w-full gap-2 sm:w-auto">
              <ConfirmButton
                className="max-sm:flex-1 max-sm:px-3"
                title={`Aplicar em todos os ${rows.length} da lista?`}
                description="Os preços sugeridos (ou editados) passam a valer na vitrine. Dá para desfazer depois."
                onConfirm={() => apply(rows.map((r) => r.product.id))}
              >
                Aplicar em todos
              </ConfirmButton>
              <ConfirmButton
                variant="default"
                className="max-sm:flex-1 max-sm:px-3"
                title={`Aplicar em ${selected.size} ${selected.size === 1 ? "produto" : "produtos"}?`}
                description="Os preços sugeridos (ou editados) passam a valer na vitrine. Dá para desfazer depois."
                onConfirm={() => apply([...selected])}
              >
                {applying && <Loader2 className="size-4 animate-spin" />}
                <span className="sm:hidden">Aplicar em {selected.size}</span>
                <span className="max-sm:hidden">Aplicar nos selecionados</span>
              </ConfirmButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DiffLabel({ diff, className }: { diff: number; className?: string }) {
  return (
    <span className={cn("tabular-nums", diff > 0 ? "text-[#9b4f4e]" : diff < 0 ? "text-green-700" : "text-muted-foreground", className)}>
      {diff === 0 ? "—" : `${diff > 0 ? "+" : "−"}${formatBRL(Math.abs(diff))}`}
    </span>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <p className="text-sm text-muted-foreground">O gráfico aparece a partir da segunda leitura.</p>;
  const w = 400, h = 90, pad = 6;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [pad + (i / (values.length - 1)) * (w - 2 * pad), pad + (1 - (v - min) / span) * (h - 2 * pad)]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" role="img" aria-label={`Cotação entre ${brlRate(min)} e ${brlRate(max)}`}>
        <path d={`${d} L${last[0]},${h} L${pts[0][0]},${h} Z`} fill="#C9A66B" opacity="0.12" />
        <path d={d} fill="none" stroke="#8A6A35" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
        <circle cx={last[0]} cy={last[1]} r="3.5" fill="#3D2E2C" />
      </svg>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>mín. {brlRate(min)}</span>
        <span>máx. {brlRate(max)}</span>
      </div>
    </div>
  );
}
