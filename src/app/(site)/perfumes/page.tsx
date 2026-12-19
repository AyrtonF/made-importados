import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/site/catalog-browser";
import { SectionTitle } from "@/components/site/ornament";
import { getCatalog, getSettings } from "@/lib/data";

export const revalidate = 300;
export const metadata: Metadata = { title: "Perfumes" };

export default async function PerfumesPage() {
  const [{ products, categories, brands }, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionTitle eyebrow="Coleção completa" title="Perfumes" className="mb-10 lg:mb-14" />
      <Suspense fallback={<div className="h-96" />}>
        <CatalogBrowser products={products} categories={categories} brands={brands} lowStock={settings.low_stock_threshold} />
      </Suspense>
    </div>
  );
}
