"use client";

import { useSearchParams, usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { effectivePrice, genderLabel, isPromoActive } from "@/lib/format";
import type { Brand, Category, ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

type Sort = "relevancia" | "menor" | "maior" | "novidades";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function CatalogBrowser({
  products,
  categories,
  brands,
  lowStock,
}: {
  products: ProductView[];
  categories: Category[];
  brands: Brand[];
  lowStock: number;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const categoria = params.get("categoria") ?? "";
  const genero = params.get("genero") ?? "";
  const familia = params.get("familia") ?? "";
  const marca = params.get("marca") ?? "";
  const promo = params.get("promo") === "1";
  const sort = (params.get("ordem") as Sort) || "relevancia";

  // Só troca a URL: o filtro roda no navegador, sem esperar o servidor.
  const show = (next: URLSearchParams) => window.history.replaceState(null, "", `${pathname}${next.size ? `?${next}` : ""}`);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    show(next);
  };

  const families = useMemo(
    () => [...new Set(products.map((p) => p.family).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [products],
  );
  const usedBrands = useMemo(() => brands.filter((b) => products.some((p) => p.brand_id === b.id)), [brands, products]);

  const filtered = useMemo(() => {
    const nq = norm(q.trim());
    let list = products.filter((p) => {
      if (nq && !norm(`${p.name} ${p.brand?.name ?? ""} ${p.family ?? ""} ${p.notes_top ?? ""} ${p.notes_heart ?? ""} ${p.notes_base ?? ""}`).includes(nq)) return false;
      if (categoria && p.category?.slug !== categoria) return false;
      if (genero && p.gender !== genero) return false;
      if (familia && p.family !== familia) return false;
      if (marca && p.brand?.slug !== marca) return false;
      if (promo && !isPromoActive(p)) return false;
      return true;
    });
    if (sort === "menor") list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    if (sort === "maior") list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    if (sort === "novidades") list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
    // esgotados por último
    return [...list].sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0));
  }, [products, q, categoria, genero, familia, marca, promo, sort]);

  const activeCount = [categoria, genero, familia, marca, promo ? "1" : ""].filter(Boolean).length;

  const Filters = (
    <div className="space-y-7">
      <FilterGroup label="Coleção">
        <Chip active={!categoria} onClick={() => setParam("categoria", null)}>Todas</Chip>
        {categories.map((c) => (
          <Chip key={c.id} active={categoria === c.slug} onClick={() => setParam("categoria", c.slug)}>{c.name}</Chip>
        ))}
      </FilterGroup>
      <FilterGroup label="Para quem">
        <Chip active={!genero} onClick={() => setParam("genero", null)}>Todos</Chip>
        {(["feminino", "masculino", "unissex"] as const).map((g) => (
          <Chip key={g} active={genero === g} onClick={() => setParam("genero", g)}>{genderLabel(g)}</Chip>
        ))}
      </FilterGroup>
      {families.length > 0 && (
        <FilterGroup label="Família olfativa">
          <Chip active={!familia} onClick={() => setParam("familia", null)}>Todas</Chip>
          {families.map((f) => (
            <Chip key={f} active={familia === f} onClick={() => setParam("familia", f)}>{f}</Chip>
          ))}
        </FilterGroup>
      )}
      {usedBrands.length > 0 && (
        <FilterGroup label="Marca">
          <Chip active={!marca} onClick={() => setParam("marca", null)}>Todas</Chip>
          {usedBrands.map((b) => (
            <Chip key={b.id} active={marca === b.slug} onClick={() => setParam("marca", b.slug)}>{b.name}</Chip>
          ))}
        </FilterGroup>
      )}
      <FilterGroup label="Ofertas">
        <Chip active={promo} onClick={() => setParam("promo", promo ? null : "1")}>Só promoções</Chip>
      </FilterGroup>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
      <aside className="hidden lg:block">{Filters}</aside>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              defaultValue={q}
              placeholder="Buscar por nome, marca ou nota"
              aria-label="Buscar perfumes"
              className="h-11 rounded-full bg-white pl-10"
              onChange={(e) => setParam("q", e.target.value || null)}
            />
          </div>
          <div className="flex gap-2">
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-11 flex-1 rounded-full lg:hidden">
                  <SlidersHorizontal className="size-4" /> Filtros{activeCount ? ` (${activeCount})` : ""}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[85svh] overflow-y-auto rounded-t-2xl bg-marfim">
                <SheetHeader>
                  <SheetTitle className="font-display text-2xl font-normal">Filtros</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-4">{Filters}</div>
                <div className="sticky bottom-0 border-t border-border bg-marfim p-4">
                  <Button className="h-11 w-full rounded-full" onClick={() => setFiltersOpen(false)}>
                    Ver {filtered.length} {filtered.length === 1 ? "perfume" : "perfumes"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <Select value={sort} onValueChange={(v) => setParam("ordem", v === "relevancia" ? null : v)}>
              <SelectTrigger className="!h-11 flex-1 rounded-full bg-white sm:w-48" aria-label="Ordenar">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevancia">Destaques</SelectItem>
                <SelectItem value="menor">Menor preço</SelectItem>
                <SelectItem value="maior">Maior preço</SelectItem>
                <SelectItem value="novidades">Novidades</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex min-h-8 flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{filtered.length} {filtered.length === 1 ? "perfume" : "perfumes"}</span>
          {activeCount > 0 && (
            <button className="inline-flex items-center gap-1 text-marrom underline underline-offset-4" onClick={() => show(new URLSearchParams(q ? { q } : {}))}>
              <X className="size-3.5" /> Limpar filtros
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">Nenhum perfume encontrado com esses filtros.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} lowStock={lowStock} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3 text-[10px] text-dourado-escuro">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-9 rounded-full border px-3.5 text-xs transition-colors",
        active ? "border-marrom bg-marrom text-marfim" : "border-input bg-white text-marrom hover:border-marrom/40",
      )}
    >
      {children}
    </button>
  );
}
