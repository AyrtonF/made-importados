"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { Field, Toggle } from "@/components/admin/product-form";
import type { Rounding, AdminSettings } from "@/lib/types";
import { onlyDigits } from "@/lib/whatsapp";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

export default function ConfiguracoesPage() {
  const { data } = useLoad(async () => {
    const { data, error } = await sb().from("settings").select("*").eq("id", 1).single();
    if (error) throw error;
    return data as AdminSettings;
  });
  if (!data) return <p className="text-muted-foreground">Carregando...</p>;
  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: AdminSettings }) {
  const [s, setS] = useState<AdminSettings>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof AdminSettings>(k: K, v: AdminSettings[K]) => setS({ ...s, [k]: v });
  const n = (v: string) => Number(v.replace(",", ".")) || 0;

  const save = async () => {
    const phone = onlyDigits(s.whatsapp_number);
    if (phone.length < 12) return toast.error("WhatsApp com DDI e DDD, ex.: 5581999999999");
    if (s.reservation_hours < 1 || s.reservation_hours > 720) return toast.error("A reserva deve durar entre 1 e 720 horas");
    if (s.max_qty_per_item < 1 || s.max_qty_per_item > 20) return toast.error("O máximo por produto deve ficar entre 1 e 20");
    setSaving(true);
    const { usd_dismissed_rate: _d, ...values } = s;
    void _d;
    const { error } = await sb().from("settings").update({ ...values, whatsapp_number: phone, instagram_handle: s.instagram_handle.replace(/^@/, "") }).eq("id", 1);
    setSaving(false);
    if (error) return toast.error(errorMessage(error));
    await publish("Configurações salvas");
  };

  return (
    <div className="space-y-6 pb-10">
      <PageHeader title="Configurações" actions={<Button className="rounded-full" disabled={saving} onClick={save}>{saving && <Loader2 className="size-4 animate-spin" />} Salvar</Button>} />

      <Panel className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-medium sm:col-span-2">Contato</h2>
        <Field label="WhatsApp que recebe os pedidos" hint="Com 55 + DDD, só números. Ex.: 5581999999999">
          <Input inputMode="tel" value={s.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} />
        </Field>
        <Field label="Instagram" hint="Sem o @">
          <Input value={s.instagram_handle} onChange={(e) => set("instagram_handle", e.target.value)} />
        </Field>
      </Panel>

      <Panel className="grid gap-5 p-5 sm:p-6">
        <h2 className="font-medium">Textos do site</h2>
        <Field label="Faixa de aviso no topo" hint="Deixe vazio para esconder">
          <Input value={s.announcement} onChange={(e) => set("announcement", e.target.value)} maxLength={140} />
        </Field>
        <Field label="Sobre a loja">
          <Textarea rows={5} value={s.about_text} onChange={(e) => set("about_text", e.target.value)} />
        </Field>
        <Field label="Entregas" hint="Aparece na finalização do pedido e na página Sobre">
          <Textarea rows={3} value={s.delivery_text} onChange={(e) => set("delivery_text", e.target.value)} />
        </Field>
        <Field label="Avisar estoque baixo a partir de (unidades)">
          <Input inputMode="numeric" value={s.low_stock_threshold} onChange={(e) => set("low_stock_threshold", Math.trunc(n(e.target.value)))} className="max-w-32" />
        </Field>
      </Panel>

      <Panel className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <h2 className="font-medium">Reserva de estoque</h2>
          <p className="text-sm text-muted-foreground">Ao finalizar no site, os itens ficam reservados até você marcar a venda como concluída ou não.</p>
        </div>
        <Field label="Reserva expira após (horas)" hint="Sem resposta nesse prazo, os itens voltam para a vitrine. Vale para novos pedidos">
          <Input inputMode="numeric" value={s.reservation_hours} onChange={(e) => set("reservation_hours", Math.trunc(n(e.target.value)))} />
        </Field>
        <Field label="Máximo por produto em cada pedido" hint="Evita que um só pedido reserve todo o estoque">
          <Input inputMode="numeric" value={s.max_qty_per_item} onChange={(e) => set("max_qty_per_item", Math.trunc(n(e.target.value)))} />
        </Field>
      </Panel>

      <Panel className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <h2 className="font-medium">Regras do dólar</h2>
          <p className="text-sm text-muted-foreground">Usadas na prévia de reajuste. Nada muda na vitrine sem você aprovar.</p>
        </div>
        <Field label="Avisar quando o dólar variar (%)" hint="Variação desde o último reajuste de cada produto">
          <Input inputMode="decimal" value={s.usd_alert_threshold_pct} onChange={(e) => set("usd_alert_threshold_pct", n(e.target.value))} />
        </Field>
        <Field label="Repasse padrão (%)" hint="Quanto do preço acompanha o dólar. 100% = proporcional">
          <Input inputMode="decimal" value={s.usd_pass_through_pct} onChange={(e) => set("usd_pass_through_pct", n(e.target.value))} />
        </Field>
        <Field label="Spread sobre o dólar comercial (%)" hint="Se você paga acima do comercial (cartão, câmbio)">
          <Input inputMode="decimal" value={s.usd_spread_pct} onChange={(e) => set("usd_spread_pct", n(e.target.value))} />
        </Field>
        <Field label="Arredondamento">
          <Select value={s.usd_rounding} onValueChange={(v) => set("usd_rounding", v as Rounding)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ending90">Final ,90 (ex.: R$ 311,90)</SelectItem>
              <SelectItem value="integer">Valor inteiro (ex.: R$ 312,00)</SelectItem>
              <SelectItem value="none">Sem arredondar</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Toggle label="Aplicar o reajuste também no preço promocional" checked={s.usd_apply_to_promo} onChange={(v) => set("usd_apply_to_promo", v)} />
        </div>
      </Panel>
    </div>
  );
}
