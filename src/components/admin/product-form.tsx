"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/format";
import type { Brand, Category, Product } from "@/lib/types";
import { deleteImage, errorMessage, publish, sb } from "@/lib/admin/client";
import { ImageUploader } from "./image-uploader";
import { Panel } from "./page-header";
import { ConfirmButton } from "./confirm-button";

type Form = Omit<Product, "id" | "created_at" | "updated_at">;

const EMPTY: Form = {
  name: "", slug: "", brand_id: null, category_id: null, gender: "unissex", family: "", volume_ml: 100,
  concentration: "Eau de Parfum", description: "", notes_top: "", notes_heart: "", notes_base: "", images: [],
  price: 0, promo_price: null, promo_starts_at: null, promo_ends_at: null, stock: 0, featured: false,
  active: true, sort_order: 0, usd_ref: null, usd_pass_through: null,
};

export const toLocalInput = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);
const num = (v: string) => (v === "" ? null : Number(v.replace(",", ".")));

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(product ? { ...EMPTY, ...product } : EMPTY);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const originalImages = product?.images ?? [];

  useEffect(() => {
    const c = sb();
    c.from("categories").select("*").order("sort_order").then(({ data }) => setCategories((data ?? []) as Category[]));
    c.from("brands").select("*").order("name").then(({ data }) => setBrands((data ?? []) as Brand[]));
    if (!product) {
      // novo produto: dólar de referência = última cotação registrada
      c.from("usd_rates").select("rate").order("fetched_at", { ascending: false }).limit(1).then(({ data }) => {
        if (data?.[0]) setForm((f) => ({ ...f, usd_ref: Number(data[0].rate) }));
      });
    }
  }, [product]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) =>
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (!slugTouched && (k === "name" || k === "brand_id" || k === "volume_ml")) {
        const brand = brands.find((b) => b.id === next.brand_id)?.name ?? "";
        next.slug = slugify(`${brand} ${next.name} ${next.volume_ml ? `${next.volume_ml}ml` : ""}`);
      }
      return next;
    });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Informe o nome");
    if (!form.slug) return toast.error("Informe o endereço (slug)");
    if (!(form.price > 0)) return toast.error("Informe o preço");
    if (form.promo_price != null && form.promo_price >= form.price) return toast.error("O preço promocional precisa ser menor que o preço");
    setSaving(true);
    const payload = {
      ...form,
      family: form.family || null,
      notes_top: form.notes_top || null,
      notes_heart: form.notes_heart || null,
      notes_base: form.notes_base || null,
      concentration: form.concentration || null,
    };
    const q = product
      ? sb().from("products").update(payload).eq("id", product.id).select("id").single()
      : sb().from("products").insert(payload).select("id").single();
    const { data, error } = await q;
    setSaving(false);
    if (error) {
      return toast.error(error.code === "23505" ? "Já existe um produto com esse endereço (slug)" : errorMessage(error));
    }
    // apaga do Storage as fotos removidas
    originalImages.filter((u) => !form.images.includes(u)).forEach((u) => void deleteImage(u));
    await publish(product ? "Produto atualizado" : "Produto criado");
    router.push(product ? "/admin/produtos" : `/admin/produtos/${data.id}`);
    router.refresh();
  };

  const remove = async () => {
    if (!product) return;
    const { error } = await sb().from("products").delete().eq("id", product.id);
    if (error) {
      toast.error(errorMessage(error));
      return;
    }
    product.images.forEach((u) => void deleteImage(u));
    await publish("Produto excluído");
    router.push("/admin/produtos");
  };

  return (
    <form onSubmit={save} className="space-y-6 pb-24">
      <Panel className="space-y-5 p-5 sm:p-6">
        <h2 className="font-medium">Fotos</h2>
        <ImageUploader value={form.images} onChange={(v) => set("images", v)} folder="produtos" />
      </Panel>

      <Panel className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-medium sm:col-span-2">Informações</h2>
        <Field label="Nome" className="sm:col-span-2">
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Khamrah" required />
        </Field>
        <Field label="Marca">
          <Select value={form.brand_id ?? "none"} onValueChange={(v) => set("brand_id", v === "none" ? null : v)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sem marca</SelectItem>
              {brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Categoria">
          <Select value={form.category_id ?? "none"} onValueChange={(v) => set("category_id", v === "none" ? null : v)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sem categoria</SelectItem>
              {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Para">
          <Select value={form.gender} onValueChange={(v) => set("gender", v as Form["gender"])}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="feminino">Feminino</SelectItem>
              <SelectItem value="masculino">Masculino</SelectItem>
              <SelectItem value="unissex">Unissex</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Família olfativa">
          <Input value={form.family ?? ""} onChange={(e) => set("family", e.target.value)} placeholder="Ex.: Oriental Especiado" />
        </Field>
        <Field label="Volume (ml)">
          <Input inputMode="numeric" value={form.volume_ml ?? ""} onChange={(e) => set("volume_ml", num(e.target.value))} />
        </Field>
        <Field label="Concentração">
          <Input value={form.concentration ?? ""} onChange={(e) => set("concentration", e.target.value)} placeholder="Eau de Parfum" />
        </Field>
        <Field label="Descrição" className="sm:col-span-2">
          <Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="Notas de saída"><Input value={form.notes_top ?? ""} onChange={(e) => set("notes_top", e.target.value)} /></Field>
        <Field label="Notas de corpo"><Input value={form.notes_heart ?? ""} onChange={(e) => set("notes_heart", e.target.value)} /></Field>
        <Field label="Notas de fundo" className="sm:col-span-2"><Input value={form.notes_base ?? ""} onChange={(e) => set("notes_base", e.target.value)} /></Field>
      </Panel>

      <Panel className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-medium sm:col-span-2">Preço e estoque</h2>
        <Field label="Preço (R$)">
          <Input inputMode="decimal" value={form.price || ""} onChange={(e) => set("price", num(e.target.value) ?? 0)} required />
        </Field>
        <Field label="Estoque (unidades)">
          <Input inputMode="numeric" value={form.stock} onChange={(e) => set("stock", Math.max(0, Math.trunc(num(e.target.value) ?? 0)))} />
        </Field>
        <Field label="Preço promocional (R$)" hint="Deixe vazio para sem promoção">
          <Input inputMode="decimal" value={form.promo_price ?? ""} onChange={(e) => set("promo_price", num(e.target.value))} />
        </Field>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:gap-3">
          <Field label="Promo começa">
            <Input type="datetime-local" value={toLocalInput(form.promo_starts_at)} onChange={(e) => set("promo_starts_at", fromLocalInput(e.target.value))} />
          </Field>
          <Field label="Promo termina">
            <Input type="datetime-local" value={toLocalInput(form.promo_ends_at)} onChange={(e) => set("promo_ends_at", fromLocalInput(e.target.value))} />
          </Field>
        </div>
        <Field label="Dólar de referência (R$)" hint="Cotação do dia em que este preço foi definido">
          <Input inputMode="decimal" value={form.usd_ref ?? ""} onChange={(e) => set("usd_ref", num(e.target.value))} />
        </Field>
        <Field label="Repasse do dólar (%)" hint="Vazio = usa o padrão das configurações">
          <Input inputMode="decimal" value={form.usd_pass_through ?? ""} onChange={(e) => set("usd_pass_through", num(e.target.value))} />
        </Field>
      </Panel>

      <Panel className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
        <h2 className="font-medium sm:col-span-3">Exibição</h2>
        <Toggle label="Visível na vitrine" checked={form.active} onChange={(v) => set("active", v)} />
        <Toggle label="Destaque na página inicial" checked={form.featured} onChange={(v) => set("featured", v)} />
        <Field label="Ordem (menor aparece antes)">
          <Input inputMode="numeric" value={form.sort_order} onChange={(e) => set("sort_order", Math.trunc(num(e.target.value) ?? 0))} />
        </Field>
        <Field label="Endereço da página (slug)" className="sm:col-span-3" hint={`/perfume/${form.slug || "..."}`}>
          <Input value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
        </Field>
      </Panel>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 backdrop-blur lg:left-[250px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 px-4 py-3 sm:px-6 lg:px-10">
          {product ? (
            <ConfirmButton title="Excluir este produto?" description="Ele some da vitrine e as fotos são apagadas. Pedidos antigos continuam com o nome registrado." onConfirm={remove} variant="ghost" className="text-destructive max-sm:px-2">
              <Trash2 className="size-4" /> Excluir
            </ConfirmButton>
          ) : <span />}
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="rounded-full max-sm:px-3" onClick={() => router.back()}>Cancelar</Button>
            <Button type="submit" disabled={saving} className="rounded-full px-5 sm:px-8">
              {saving && <Loader2 className="size-4 animate-spin" />} Salvar
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

export function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
