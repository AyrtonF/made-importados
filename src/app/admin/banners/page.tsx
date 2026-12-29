"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { BannerImageField } from "@/components/admin/banner-image-field";
import { BannerPreview } from "@/components/admin/banner-preview";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { Field, fromLocalInput, toLocalInput } from "@/components/admin/product-form";
import { bannerShowsOn } from "@/lib/banners";
import type { Banner } from "@/lib/types";
import { deleteImage, errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

type Draft = Omit<Banner, "id"> & { id?: string };
const EMPTY: Draft = { title: "", subtitle: "", cta_label: "Ver coleção", cta_href: "/perfumes", image_desktop: null, image_mobile: null, reuse_on_desktop: false, reuse_on_mobile: false, sort_order: 0, active: true, starts_at: null, ends_at: null };

export default function BannersPage() {
  const { data, loading, reload } = useLoad(async () => {
    const { data, error } = await sb().from("banners").select("*").order("sort_order");
    if (error) throw error;
    return data as Banner[];
  });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    const { id, ...values } = draft;
    const { error } = id
      ? await sb().from("banners").update(values).eq("id", id)
      : await sb().from("banners").insert({ ...values, sort_order: (data?.length ?? 0) + 1 });
    setSaving(false);
    if (error) return toast.error(errorMessage(error));
    setDraft(null);
    await publish("Banner salvo");
    reload();
  };

  const remove = async (b: Banner) => {
    const { error } = await sb().from("banners").delete().eq("id", b.id);
    if (error) return toast.error(errorMessage(error));
    [b.image_desktop, b.image_mobile].forEach((u) => u && void deleteImage(u));
    await publish("Banner excluído");
    reload();
  };

  const move = async (i: number, d: -1 | 1) => {
    if (!data) return;
    const a = data[i], b = data[i + d];
    await Promise.all([
      sb().from("banners").update({ sort_order: b.sort_order }).eq("id", a.id),
      sb().from("banners").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    await publish("Ordem alterada");
    reload();
  };

  const toggleActive = async (b: Banner, v: boolean) => {
    const { error } = await sb().from("banners").update({ active: v }).eq("id", b.id);
    if (error) return toast.error(errorMessage(error));
    await publish(v ? "Banner ativado" : "Banner desativado");
    reload();
  };

  return (
    <>
      <PageHeader
        title="Banners"
        description="Carrossel do topo da página inicial. Desktop 1920 × 800 px, celular 1080 × 1350 px."
        actions={<Button className="rounded-full" onClick={() => setDraft({ ...EMPTY })}><Plus className="size-4" /> Novo banner</Button>}
      />
      {loading && !data ? <p className="text-muted-foreground">Carregando...</p> : (
        <div className="space-y-3">
          {data?.length === 0 && <Panel className="p-10 text-center text-sm text-muted-foreground">Sem banners. A página inicial mostra um destaque padrão com o nome da loja.</Panel>}
          {data?.map((b, i) => (
            <Panel key={b.id} className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:p-4">
              <div className="aspect-[12/5] w-full shrink-0 overflow-hidden rounded-md bg-ebano sm:w-56">
                {(b.image_desktop ?? b.image_mobile) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.image_desktop ?? b.image_mobile ?? ""} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{b.title || "(sem título)"}</p>
                <p className="line-clamp-1 text-sm text-muted-foreground">{b.subtitle}</p>
                {!bannerShowsOn(b, "mobile") && <p className="mt-1 text-xs text-dourado-escuro">Só no computador</p>}
                {!bannerShowsOn(b, "desktop") && <p className="mt-1 text-xs text-dourado-escuro">Só no celular</p>}
              </div>
              <div className="flex items-center gap-1">
                <Switch checked={b.active} onCheckedChange={(v) => toggleActive(b, v)} aria-label="Ativo" />
                <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir"><ArrowUp className="size-4" /></Button>
                <Button variant="ghost" size="icon" disabled={i === (data?.length ?? 0) - 1} onClick={() => move(i, 1)} aria-label="Descer"><ArrowDown className="size-4" /></Button>
                <Button variant="outline" size="icon" onClick={() => setDraft({ ...b })} aria-label="Editar"><Pencil className="size-4" /></Button>
                <ConfirmButton variant="ghost" className="text-destructive" title="Excluir este banner?" onConfirm={() => remove(b)}><Trash2 className="size-4" /></ConfirmButton>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[94svh] overflow-y-auto sm:max-w-2xl lg:max-w-4xl xl:max-w-[min(90rem,calc(100%-2rem))]">
          <DialogHeader><DialogTitle>{draft?.id ? "Editar banner" : "Novo banner"}</DialogTitle></DialogHeader>
          {draft && (
            // Em telas largas, o celular é uma coluna alta à direita. --previa é a altura da prévia do
            // computador: encolhe em telas baixas para o formulário caber sem rolar.
            <div className="grid grid-cols-1 gap-4 [--previa:max(9rem,min(326px,94svh-25.5rem))] sm:grid-cols-[3.1fr_0.64fr] xl:grid-cols-[minmax(0,1fr)_calc((var(--previa)+228px)*0.6414)] xl:gap-x-6">
              <BannerPreview screen="desktop" banner={draft} className="xl:mx-auto xl:w-full xl:max-w-[calc(var(--previa)*3.097)]" />
              <BannerPreview screen="mobile" banner={draft} className="w-60 sm:w-auto xl:row-span-3" />
              <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 xl:col-span-1">
                <BannerImageField label="Imagem do computador" width={1920} height={800} value={draft.image_desktop} onChange={(v) => setDraft((d) => d && { ...d, image_desktop: v })} reuse={draft.image_mobile ? { label: "Usar a do celular", checked: draft.reuse_on_desktop !== false, onChange: (v) => setDraft({ ...draft, reuse_on_desktop: v }) } : undefined} />
                <BannerImageField label="Imagem do celular" width={1080} height={1350} value={draft.image_mobile} onChange={(v) => setDraft((d) => d && { ...d, image_mobile: v })} reuse={draft.image_desktop ? { label: "Usar a do computador", checked: draft.reuse_on_mobile !== false, onChange: (v) => setDraft({ ...draft, reuse_on_mobile: v }) } : undefined} />
              </div>
              <div className="grid grid-cols-1 content-start gap-3 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-1">
                <Field label="Título" className="sm:col-span-2"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
                <Field label="Subtítulo" className="sm:col-span-2"><Input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></Field>
                <Field label="Texto do botão"><Input value={draft.cta_label ?? ""} onChange={(e) => setDraft({ ...draft, cta_label: e.target.value || null })} /></Field>
                <Field label="Link do botão"><Input placeholder="/perfumes?promo=1" value={draft.cta_href ?? ""} onChange={(e) => setDraft({ ...draft, cta_href: e.target.value || null })} /></Field>
                <Field label="Mostrar a partir de"><Input type="datetime-local" value={toLocalInput(draft.starts_at)} onChange={(e) => setDraft({ ...draft, starts_at: fromLocalInput(e.target.value) })} /></Field>
                <Field label="Mostrar até"><Input type="datetime-local" value={toLocalInput(draft.ends_at)} onChange={(e) => setDraft({ ...draft, ends_at: fromLocalInput(e.target.value) })} /></Field>
              </div>
            </div>
          )}
          <DialogFooter className="items-center sm:justify-between">
            {draft && (
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={draft.active} onCheckedChange={(v) => setDraft({ ...draft, active: v })} /> Ativo
              </label>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDraft(null)}>Cancelar</Button>
              <Button disabled={saving} onClick={save}>Salvar</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
