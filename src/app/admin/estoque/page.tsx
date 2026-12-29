"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel } from "@/components/admin/page-header";
import type { Availability, Product, Settings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

type Filter = "todos" | "baixo" | "esgotados";

export default function EstoquePage() {
  const { data, setData, loading, error } = useLoad(async () => {
    const [p, s, a] = await Promise.all([
      sb().from("products").select("id,name,volume_ml,stock,images,active").order("stock").order("name"),
      sb().from("settings").select("low_stock_threshold").eq("id", 1).single(),
      sb().rpc("product_availability"),
    ]);
    if (p.error) throw p.error;
    if (a.error) throw a.error;
    const reserved = Object.fromEntries((a.data as Availability[]).map((x) => [x.product_id, x.reserved]));
    return { reserved, products: p.data as Product[], low: (s.data as Pick<Settings, "low_stock_threshold"> | null)?.low_stock_threshold ?? 3 };
  });
  const [filter, setFilter] = useState<Filter>("todos");
  const [dirty, setDirty] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  const list = useMemo(() => {
    if (!data) return [];
    return data.products.filter((p) =>
      filter === "esgotados" ? p.stock === 0 : filter === "baixo" ? p.stock > 0 && p.stock <= data.low : true,
    );
  }, [data, filter]);

  const value = (p: Product) => dirty[p.id] ?? p.stock;
  const change = (p: Product, v: number) => {
    const n = Math.max(0, Math.trunc(Number.isFinite(v) ? v : 0));
    setDirty((d) => {
      const next = { ...d };
      if (n === p.stock) delete next[p.id];
      else next[p.id] = n;
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      for (const [id, stock] of Object.entries(dirty)) {
        const { error } = await sb().from("products").update({ stock }).eq("id", id);
        if (error) throw error;
      }
      setData((d) => d && { ...d, products: d.products.map((p) => (p.id in dirty ? { ...p, stock: dirty[p.id] } : p)) });
      setDirty({});
      await publish("Estoque atualizado");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const changed = Object.keys(dirty).length;

  return (
    <>
      <PageHeader title="Estoque" description="Informe o que você tem em mãos, contando os reservados. A vitrine mostra o estoque menos as reservas." />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["todos", "baixo", "esgotados"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn("h-9 whitespace-nowrap rounded-full border px-4 text-sm", filter === f ? "border-marrom bg-marrom text-marfim" : "border-input bg-white")}
          >
            {f === "todos" ? "Todos" : f === "baixo" ? `Estoque baixo (≤ ${data?.low ?? 3})` : "Esgotados"}
          </button>
        ))}
      </div>
      {error && <p className="mb-4 text-destructive">{error}</p>}
      {loading && !data ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : (
        <Panel className="divide-y divide-border">
          {list.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">Nada aqui.</p>}
          {list.map((p) => (
            <div key={p.id} className={cn("flex items-center gap-3 p-3 sm:p-4", p.id in dirty && "bg-dourado/10")}>
              {/* No celular o nome e a reserva ficam em linhas separadas */}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:contents">
              <Link href={`/admin/produtos/${p.id}`} className="min-w-0 text-sm font-medium hover:underline sm:flex-1 sm:truncate">
                {p.name} {p.volume_ml ? <span className="text-muted-foreground">· {p.volume_ml}ml</span> : null}
                {!p.active && <span className="ml-2 text-xs text-muted-foreground">(oculto)</span>}
              </Link>
              {(data?.reserved[p.id] ?? 0) > 0 && (
                <span className="shrink-0 text-xs text-dourado-escuro sm:text-right">
                  {data!.reserved[p.id]} {data!.reserved[p.id] === 1 ? "reservado" : "reservados"}
                </span>
              )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="outline" size="icon" className="size-10" aria-label="Diminuir" onClick={() => change(p, value(p) - 1)}><Minus className="size-4" /></Button>
                <Input
                  inputMode="numeric"
                  aria-label={`Estoque de ${p.name}`}
                  className="h-10 w-16 text-center"
                  value={value(p)}
                  onChange={(e) => change(p, Number(e.target.value))}
                />
                <Button variant="outline" size="icon" className="size-10" aria-label="Aumentar" onClick={() => change(p, value(p) + 1)}><Plus className="size-4" /></Button>
              </div>
            </div>
          ))}
        </Panel>
      )}
      {changed > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 backdrop-blur lg:left-[250px]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-10">
            <span className="text-sm">{changed} {changed === 1 ? "alteração" : "alterações"}</span>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => setDirty({})}>Descartar</Button>
              <Button className="rounded-full" disabled={saving} onClick={save}>Salvar estoque</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
