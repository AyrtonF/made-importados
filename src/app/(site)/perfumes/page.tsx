import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/site/catalog-browser";
import { SectionTitle } from "@/components/site/ornament";
import { ProductCard } from "@/components/site/product-card";
import { getCatalog, getSettings } from "@/lib/data";
import type { ProductView } from "@/lib/types";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getCatalog();
  const brands = [...new Set(products.map((p) => p.brand?.name).filter(Boolean))].slice(0, 4);
  return {
    title: "Todos os perfumes árabes e importados",
    description: `${brands.length > 1 ? `${brands.join(", ")} e mais` : "Perfumes árabes e importados"}. Compare preços, veja o que há em estoque e peça pelo WhatsApp.`,
    // Os filtros (?categoria=, ?promo=) mostram os mesmos perfumes: tudo conta para uma página só.
    alternates: { canonical: "/perfumes" },
  };
}

export default async function PerfumesPage() {
  const [{ products, categories, brands }, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionTitle eyebrow="Coleção completa" title="Perfumes" as="h1" className="mb-10 lg:mb-14" />
      <Suspense fallback={<CatalogFallback products={products} lowStock={settings.low_stock_threshold} />}>
        <CatalogBrowser products={products} categories={categories} brands={brands} lowStock={settings.low_stock_threshold} />
      </Suspense>
    </div>
  );
}

/**
 * O catálogo com filtros só monta no navegador. Esta versão vai pronta no HTML, para
 * o Google achar o link de cada perfume, e guarda o lugar dos filtros para nada pular.
 */
function CatalogFallback({ products, lowStock }: { products: ProductView[]; lowStock: number }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
      <div className="hidden lg:block" />
      <div>
        <div className="h-[100px] sm:h-11" />
        <div className="mt-4 h-8" />
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
          {[...products].sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0)).map((p) => (
            <ProductCard key={p.id} product={p} lowStock={lowStock} />
          ))}
        </div>
      </div>
    </div>
  );
}
