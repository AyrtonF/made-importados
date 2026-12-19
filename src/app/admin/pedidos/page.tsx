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

const LABEL: Record<OrderStatus, string> = { novo: "Novo", confirmado: "Confirmado", cancelado: "Cancelado" };

export default function PedidosPage() {
  const [status, setStatus] = useState<OrderStatus | "todos">("novo");
  const { data, loading, reload } = useLoad(async () => {
    let q = sb().from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (status !== "todos") q = q.eq("status", status);
    const { data, error } = await q;
    if (error) throw error;
    return data as Order[];
  }, [status]);

  const setOrderStatus = async (o: Order, next: OrderStatus) => {
    const { error } = await sb().rpc("set_order_status", { p_order_id: o.id, p_status: next });
    if (error) return toast.error(errorMessage(error));
    await publish(next === "confirmado" ? `Pedido #${o.id} confirmado e estoque baixado` : next === "cancelado" ? `Pedido #${o.id} cancelado` : `Pedido #${o.id} reaberto`);
    reload();
  };

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Cada finalização pelo site vira um pedido aqui. Confirme quando a venda fechar no WhatsApp: o estoque baixa sozinho."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["novo", "confirmado", "cancelado", "todos"] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={cn("h-9 rounded-full border px-4 text-sm", status === s ? "border-marrom bg-marrom text-marfim" : "border-input bg-white")}>
            {s === "todos" ? "Todos" : LABEL[s]}
          </button>
        ))}
      </div>
      {loading && !data ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : data?.length === 0 ? (
        <Panel className="p-10 text-center text-sm text-muted-foreground">Nenhum pedido {status !== "todos" ? LABEL[status].toLowerCase() : ""}.</Panel>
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
                </div>
                <Badge variant="outline" className={cn(o.status === "novo" && "border-dourado text-dourado-escuro", o.status === "confirmado" && "border-green-700 text-green-800", o.status === "cancelado" && "text-muted-foreground")}>
                  {LABEL[o.status]}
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
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <span className="font-semibold">{formatBRL(Number(o.subtotal))}</span>
                <div className="flex flex-wrap gap-2">
                  {o.status === "novo" && (
                    <>
                      <ConfirmButton size="sm" variant="ghost" title={`Cancelar o pedido #${o.id}?`} onConfirm={() => setOrderStatus(o, "cancelado")} confirmLabel="Cancelar pedido">
                        <X className="size-4" /> Cancelar
                      </ConfirmButton>
                      <ConfirmButton size="sm" variant="default" title={`Confirmar a venda #${o.id}?`} description="O estoque dos itens será baixado." onConfirm={() => setOrderStatus(o, "confirmado")}>
                        <Check className="size-4" /> Confirmar venda
                      </ConfirmButton>
                    </>
                  )}
                  {o.status !== "novo" && (
                    <ConfirmButton size="sm" title={`Reabrir o pedido #${o.id}?`} description={o.status === "confirmado" ? "O estoque baixado volta para os produtos." : undefined} onConfirm={() => setOrderStatus(o, "novo")}>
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
