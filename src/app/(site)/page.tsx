import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gem, MessageCircle, Sparkles } from "lucide-react";
import { BannerCarousel } from "@/components/site/banner-carousel";
import { JsonLd } from "@/components/site/json-ld";
import { SectionTitle } from "@/components/site/ornament";
import { ProductCard } from "@/components/site/product-card";
import { getBanners, getCatalog, getSettings } from "@/lib/data";
import { isPromoActive } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [banners, catalog, settings] = await Promise.all([getBanners(), getCatalog(), getSettings()]);
  const featured = catalog.products.filter((p) => p.featured).slice(0, 8);
  const promos = catalog.products.filter((p) => isPromoActive(p) && p.stock > 0).slice(0, 4);
  const showcase = featured.length > 0 ? featured : catalog.products.slice(0, 8);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") }} />
      <BannerCarousel banners={banners} />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Seleção da casa" title="Destaques" />
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:flex lg:flex-wrap lg:justify-center lg:[&>*]:w-[calc(25%-18px)]">
          {showcase.map((p) => (
            <ProductCard key={p.id} product={p} lowStock={settings.low_stock_threshold} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/perfumes" className="inline-flex items-center gap-2 text-sm tracking-wider text-marrom underline decoration-dourado underline-offset-8 hover:text-rose">
            Ver todos os perfumes <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {catalog.categories.length > 0 && (
        <section className="bg-rose-nevoa py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="Explore" title="Coleções" />
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {catalog.categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/perfumes?categoria=${c.slug}`}
                  className="group relative flex h-44 items-end rounded-t-[120px] rounded-b-xl justify-center overflow-hidden border border-dourado/40 bg-marfim p-6 text-center transition-colors hover:bg-white"
                >
                  <span className="pattern-star absolute inset-0 opacity-[0.07]" aria-hidden />
                  <span className="relative">
                    <span className="block font-display text-2xl text-marrom">{c.name}</span>
                    <span className="eyebrow mt-2 block text-[10px] text-dourado-escuro group-hover:text-rose">Ver coleção</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {promos.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Por tempo limitado" title="Promoções" />
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:flex lg:flex-wrap lg:justify-center lg:[&>*]:w-[calc(25%-18px)]">
            {promos.map((p) => (
              <ProductCard key={p.id} product={p} lowStock={settings.low_stock_threshold} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {[
            { icon: Gem, title: "Seleção criteriosa", text: "Fragrâncias árabes e importadas escolhidas uma a uma." },
            { icon: Sparkles, title: "Alta fixação", text: "Perfumes marcantes, que acompanham o seu dia." },
            { icon: MessageCircle, title: "Atendimento próximo", text: "Tire dúvidas e finalize seu pedido pelo WhatsApp." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col items-center gap-3 bg-marfim px-6 py-10 text-center">
              <Icon className="size-6 text-dourado" aria-hidden />
              <h3 className="font-display text-xl">{title}</h3>
              <p className="max-w-xs text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
