"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Copy, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { effectivePrice, formatBRL, isPromoActive } from "@/lib/format";
import type { Availability, Product } from "@/lib/types";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

export default function ProdutosPage() {
  const { data, setData, loading, error } = useLoad(async () => {
    const { data, error } = await sb().from("products").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) throw error;
    return data as Product[];
  });
  const { data: reserved } = useLoad(async () => {
    const { data, error } = await sb().rpc("product_availability");
    if (error) throw error;
    return Object.fromEntries((data as Availability[]).map((x) => [x.product_id, x.reserved]));
  });
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (data ?? []).filter((p) => !n || p.name.toLowerCase().includes(n));
  }, [data, q]);

  const patch = async (id: string, values: Partial<Product>, msg: string) => {
    const prev = data;
    setData((d) => d?.map((p) => (p.id === id ? { ...p, ...values } : p)) ?? null);
    const { error } = await sb().from("products").update(values).eq("id", id);
    if (error) {
      setData(prev);
      return toast.error(errorMessage(error));
    }
    await publish(msg);
  };

  const duplicate = async (p: Product) => {
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = p;
    void _id; void _c; void _u;
    const { error } = await sb().from("products").insert({ ...rest, name: `${p.name} (cópia)`, slug: `${p.slug}-copia-${Date.now().toString(36)}`, active: false });
    if (error) return toast.error(errorMessage(error));
    toast.success("Cópia criada como oculta. Edite e ative quando quiser.");
    location.reload();
  };

  return (
    <>
      <PageHeader
        title="Produtos"
        description={data ? `${data.length} cadastrados, ${data.filter((p) => p.active).length} visíveis` : undefined}
        actions={
          <Button asChild className="rounded-full">
            <Link href="/admin/produtos/novo"><Plus className="size-4" /> Novo produto</Link>
          </Button>
        }
      />
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} className="h-11 bg-white pl-9" />
      </div>
      {error && <p className="text-destructive">{error}</p>}
      {loading && !data ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : (
        <Panel className="divide-y divide-border">
          {list.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">Nenhum produto.</p>}
          {list.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
              <div className="h-16 w-13 shrink-0 overflow-hidden rounded-md bg-rose-nevoa">
                {p.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/produtos/${p.id}`} className="line-clamp-2 font-medium hover:underline sm:line-clamp-1">
                  {p.name} {p.volume_ml ? <span className="text-muted-foreground">· {p.volume_ml}ml</span> : null}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span>{formatBRL(effectivePrice(p))}</span>
                  {isPromoActive(p) && <Badge className="bg-rose text-white">Promo</Badge>}
                  {p.featured && <Badge variant="outline">Destaque</Badge>}
                  <span className={p.stock === 0 ? "text-destructive" : "text-muted-foreground"}>
                    {p.stock === 0 ? "Esgotado" : `${p.stock} em estoque`}
                  </span>
                  {(reserved?.[p.id] ?? 0) > 0 && (
                    <span className="text-dourado-escuro">
                      {reserved![p.id]} {reserved![p.id] === 1 ? "reservado" : "reservados"}
                    </span>
                  )}
                </div>
              </div>
              <label className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                Visível
                <Switch checked={p.active} onCheckedChange={(v) => patch(p.id, { active: v }, v ? "Produto visível" : "Produto oculto")} />
              </label>
              <Button variant="ghost" size="icon" aria-label={`Duplicar ${p.name}`} onClick={() => duplicate(p)}>
                <Copy className="size-4" />
              </Button>
              <Button asChild variant="outline" size="icon" aria-label={`Editar ${p.name}`}>
                <Link href={`/admin/produtos/${p.id}`}><Pencil className="size-4" /></Link>
              </Button>
            </div>
          ))}
        </Panel>
      )}
    </>
  );
}
