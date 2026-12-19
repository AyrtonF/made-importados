"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { formatBRL, formatDate } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

type Tab = "aguardando" | "expirados" | "concluidos" | "nao-concluidos" | "todos";

const TABS: { id: Tab; label: string; empty: string }[] = [
  { id: "aguardando", label: "Aguardando", empty: "Nenhum pedido aguardando." },
  { id: "expirados", label: "Expirados", empty: "Nenhuma reserva expirada." },
  { id: "concluidos", label: "Concluídos", empty: "Nenhuma venda concluída." },
  { id: "nao-concluidos", label: "Não concluídos", empty: "Nenhum pedido não concluído." },
  { id: "todos", label: "Todos", empty: "Nenhum pedido ainda." },
];

export default function PedidosPage() {
  const [tab, setTab] = useState<Tab>("aguardando");
  const { data, loading, error, reload } = useLoad(async () => {
    let q = sb().from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    const now = new Date().toISOString();
    if (tab === "aguardando") q = q.eq("status", "novo").gt("expires_at", now);
    if (tab === "expirados") q = q.eq("status", "novo").lte("expires_at", now);
    if (tab === "concluidos") q = q.eq("status", "confirmado");
    if (tab === "nao-concluidos") q = q.eq("status", "cancelado");
    const { data, error } = await q;
    if (error) throw error;
    return (data as Order[]).map((o) => ({ ...o, expired: o.status === "novo" && !!o.expires_at && o.expires_at <= now }));
  }, [tab]);

  const setOrderStatus = async (o: Order, next: OrderStatus) => {
    const { error } = await sb().rpc("set_order_status", { p_order_id: o.id, p_status: next });
    if (error) return toast.error(errorMessage(error));
    await publish(next === "confirmado" ? `Venda #${o.id} concluída e estoque baixado` : next === "cancelado" ? `Pedido #${o.id} não concluído, itens liberados` : `Pedido #${o.id} reaberto e reservado de novo`);
    reload();
  };

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Cada finalização pelo site reserva os itens e aparece aqui. Marque se a venda fechou no WhatsApp ou não."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn("h-9 rounded-full border px-4 text-sm", tab === t.id ? "border-marrom bg-marrom text-marfim" : "border-input bg-white")}>
            {t.label}
          </button>
        ))}
      </div>
      {error && <p className="mb-4 text-destructive">{error}</p>}
      {loading && !data ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : data?.length === 0 ? (
        <Panel className="p-10 text-center text-sm text-muted-foreground">{TABS.find((t) => t.id === tab)?.empty}</Panel>
      ) : (
        <div className="space-y-3">
          {data?.map((o) => (
            <Panel key={o.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">#{o.id} · {o.customer_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(o.created_at)} · {o.delivery_method === "entrega" ? `Entrega: ${o.location ?? "a combinar"}` : "Retirada"}
                  </p>
                  {o.status === "novo" && !o.expired && o.expires_at && (
                    <p className="mt-1 text-xs font-medium text-dourado-escuro">Reservado até {formatDate(o.expires_at)}</p>
                  )}
                  {o.status === "confirmado" && o.confirmed_at && (
                    <p className="mt-1 text-xs text-green-800">Venda concluída em {formatDate(o.confirmed_at)}</p>
                  )}
                </div>
                <Badge variant="outline" className={cn(o.status === "novo" && !o.expired && "border-dourado text-dourado-escuro", o.expired && "border-destructive/50 text-destructive", o.status === "confirmado" && "border-green-700 text-green-800", o.status === "cancelado" && "text-muted-foreground")}>
                  {o.expired ? "Expirado" : o.status === "novo" ? "Aguardando" : o.status === "confirmado" ? "Concluído" : "Não concluído"}
                </Badge>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {o.items.map((l) => (
                  <li key={l.product_id} className="flex justify-between gap-3">
                    <span>{l.quantity}x {l.name}{l.volume_ml ? ` ${l.volume_ml}ml` : ""}{l.promo ? " (promo)" : ""}</span>
                    <span className="shrink-0 text-muted-foreground">{formatBRL(Number(l.unit_price) * l.quantity)}</span>
                  </li>
                ))}
              </ul>
              {o.notes && <p className="mt-2 rounded-md bg-rose-nevoa/60 px-3 py-2 text-sm">Obs.: {o.notes}</p>}
              {o.expired && (
                <p className="mt-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">Reserva expirada: os itens já voltaram para a vitrine.</p>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <span className="font-semibold">{formatBRL(Number(o.subtotal))}</span>
                <div className="flex flex-wrap gap-2">
                  {o.status === "novo" && (
                    <>
                      <ConfirmButton size="sm" variant="ghost" title={`A venda #${o.id} não foi concluída?`} description={o.expired ? "O pedido sai da lista. Os itens já estavam liberados." : "A reserva é liberada e os itens voltam para a vitrine."} onConfirm={() => setOrderStatus(o, "cancelado")} confirmLabel="Não concluída">
                        <X className="size-4" /> Não concluída
                      </ConfirmButton>
                      <ConfirmButton size="sm" variant="default" className="bg-[#1f7a4d] text-white hover:bg-[#19663f]" title={`Concluir a venda #${o.id}?`} description={o.expired ? "Atenção: a reserva expirou e o estoque pode estar insuficiente. Confira se você ainda tem os itens. O estoque será baixado e a venda entra no caixa." : "O estoque dos itens será baixado e a venda entra no caixa."} onConfirm={() => setOrderStatus(o, "confirmado")} confirmLabel="Venda concluída">
                        <Check className="size-4" /> Venda concluída
                      </ConfirmButton>
                    </>
                  )}
                  {o.status !== "novo" && (
                    <ConfirmButton size="sm" title={`Reabrir o pedido #${o.id}?`} description={o.status === "confirmado" ? "A venda sai do caixa, o estoque volta para os produtos e os itens ficam reservados de novo." : "Os itens ficam reservados de novo."} onConfirm={() => setOrderStatus(o, "novo")}>
                      <RotateCcw className="size-4" /> Reabrir
                    </ConfirmButton>
                  )}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
