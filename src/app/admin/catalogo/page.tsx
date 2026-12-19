"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { slugify } from "@/lib/format";
import { errorMessage, publish, sb, useLoad } from "@/lib/admin/client";

type Row = { id: string; name: string; slug: string };

function List({ table, title, help }: { table: "categories" | "brands"; title: string; help: string }) {
  const { data, reload } = useLoad(async () => {
    const { data, error } = await sb().from(table).select("id,name,slug").order(table === "categories" ? "sort_order" : "name");
    if (error) throw error;
    return data as Row[];
  }, [table]);
  const [name, setName] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const values: Record<string, unknown> = { name: name.trim(), slug: slugify(name) };
    if (table === "categories") values.sort_order = (data?.length ?? 0) + 1;
    const { error } = await sb().from(table).insert(values);
    if (error) return toast.error(error.code === "23505" ? "Esse nome já existe" : errorMessage(error));
    setName("");
    await publish("Adicionado");
    reload();
  };

  const rename = async (row: Row, newName: string) => {
    if (!newName.trim() || newName === row.name) return;
    const { error } = await sb().from(table).update({ name: newName.trim(), slug: slugify(newName) }).eq("id", row.id);
    if (error) { toast.error(errorMessage(error)); return reload(); }
    await publish("Renomeado");
  };

  const remove = async (row: Row) => {
    const { error } = await sb().from(table).delete().eq("id", row.id);
    if (error) return toast.error(errorMessage(error));
    await publish("Excluído");
    reload();
  };

  return (
    <Panel className="p-5 sm:p-6">
      <h2 className="font-medium">{title}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{help}</p>
      <form onSubmit={add} className="mb-4 flex gap-2">
        <Input placeholder={`Nova ${table === "categories" ? "categoria" : "marca"}`} value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" size="icon" aria-label="Adicionar"><Plus className="size-4" /></Button>
      </form>
      <div className="divide-y divide-border">
        {data?.map((row) => (
          <div key={row.id} className="flex items-center gap-2 py-2">
            <Input
              defaultValue={row.name}
              className="border-transparent shadow-none hover:border-input focus:border-input"
              onBlur={(e) => rename(row, e.target.value)}
              aria-label={`Nome de ${row.name}`}
            />
            <ConfirmButton variant="ghost" className="text-destructive" title={`Excluir "${row.name}"?`} description="Os produtos ligados a ela ficam sem esse vínculo, mas não são apagados." onConfirm={() => remove(row)}>
              <Trash2 className="size-4" />
            </ConfirmButton>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function CatalogoPage() {
  return (
    <>
      <PageHeader title="Categorias e marcas" description="Usadas nos filtros da vitrine. Para renomear, clique no nome e edite." />
      <div className="grid gap-6 md:grid-cols-2">
        <List table="categories" title="Categorias" help="Ex.: Perfumes Árabes, Importados, Body Splash." />
        <List table="brands" title="Marcas" help="Ex.: Lattafa, Al Haramain, Armaf." />
      </div>
    </>
  );
}
