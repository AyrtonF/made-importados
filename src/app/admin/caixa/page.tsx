"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { useLoad } from "@/lib/admin/client";
import { fetchSales, monthStart, recifeDay, shiftMonth, sumSales } from "@/lib/admin/cash";
import { formatBRL } from "@/lib/format";

const monthLabel = (m: string) =>
  monthStart(m).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "America/Recife" });

export default function CaixaPage() {
  const [current] = useState(() => recifeDay(new Date()).slice(0, 7));
  const [month, setMonth] = useState(current);
  const { data: loaded, error } = useLoad(
    async () => ({ month, sales: await fetchSales(monthStart(month), monthStart(shiftMonth(month, 1))) }),
    [month],
  );
  // Ao trocar de mês, não mostra os números do mês anterior enquanto carrega
  const sales = loaded?.month === month ? loaded.sales : null;

  const summary = useMemo(() => {
    if (!sales) return null;
    const days = new Map<string, { count: number; total: number }>();
    const products = new Map<string, { name: string; quantity: number; total: number }>();
    for (const o of sales) {
      const day = recifeDay(o.confirmed_at);
      const d = days.get(day) ?? { count: 0, total: 0 };
      days.set(day, { count: d.count + 1, total: d.total + Number(o.subtotal) });
      for (const l of o.items) {
        const p = products.get(l.product_id) ?? { name: "", quantity: 0, total: 0 };
        products.set(l.product_id, {
          name: `${l.name}${l.volume_ml ? ` ${l.volume_ml}ml` : ""}`,
          quantity: p.quantity + l.quantity,
          total: p.total + Number(l.unit_price) * l.quantity,
        });
      }
    }
    return {
      ...sumSales(sales),
      days: [...days].sort(([a], [b]) => b.localeCompare(a)),
      products: [...products].sort(([, a], [, b]) => b.quantity - a.quantity || b.total - a.total),
    };
  }, [sales]);

  return (
    <>
      <PageHeader
        title="Caixa"
        description="Vendas marcadas como concluídas em Pedidos. Frete e descontos combinados no WhatsApp não entram."
        actions={
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" aria-label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft className="size-4" /></Button>
            <span className="min-w-40 text-center text-sm font-medium" aria-live="polite">{monthLabel(month)}</span>
            <Button variant="outline" size="icon" aria-label="Próximo mês" disabled={month >= current} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight className="size-4" /></Button>
          </div>
        }
      />
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !summary ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : summary.count === 0 ? (
        <Panel className="p-10 text-center text-sm text-muted-foreground">Nenhuma venda concluída em {monthLabel(month)}.</Panel>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Panel className="min-w-0 p-3 min-[360px]:p-4 sm:p-5 max-[359px]:[&_td]:px-1 max-[359px]:[&_th]:px-1">
            <h2 className="mb-3 font-medium">Vendas por dia</h2>
            <Table>
              <TableHeader>
                <TableRow><TableHead>Dia</TableHead><TableHead className="text-right">Vendas</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {summary.days.map(([day, d]) => (
                  <TableRow key={day}>
                    <TableCell>{day.split("-").reverse().join("/")}</TableCell>
                    <TableCell className="text-right">{d.count}</TableCell>
                    <TableCell className="text-right">{formatBRL(d.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell>Total do mês</TableCell>
                  <TableCell className="text-right">{summary.count}</TableCell>
                  <TableCell className="text-right">{formatBRL(summary.total)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Panel>
          <Panel className="min-w-0 p-3 min-[360px]:p-4 sm:p-5 max-[359px]:[&_td]:px-1 max-[359px]:[&_th]:px-1">
            <h2 className="mb-3 font-medium">Mais vendidos</h2>
            <Table>
              <TableHeader>
                <TableRow><TableHead>Produto</TableHead><TableHead className="text-right">Unidades</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {summary.products.map(([id, p], i) => (
                  <TableRow key={id}>
                    <TableCell className="whitespace-normal">{i + 1}. {p.name}</TableCell>
                    <TableCell className="text-right">{p.quantity}</TableCell>
                    <TableCell className="text-right">{formatBRL(p.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        </div>
      )}
    </>
  );
}
