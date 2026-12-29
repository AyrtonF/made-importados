import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle } from "lucide-react";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { JsonLd } from "@/components/site/json-ld";
import { Ornament } from "@/components/site/ornament";
import { Price } from "@/components/site/price";
import { ProductCard, toCartItem } from "@/components/site/product-card";
import { ProductGallery } from "@/components/site/product-gallery";
import { getCatalog, getProductBySlug, getSettings } from "@/lib/data";
import { effectivePrice, genderLabel } from "@/lib/format";
import { productDescription, productJsonLd, productSearchName } from "@/lib/seo";
import { buildQuestionMessage, buildRestockMessage, whatsappLink } from "@/lib/whatsapp";

export const revalidate = 300;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Perfume não encontrado" };
  return {
    title: productSearchName(p),
    description: productDescription(p),
    alternates: { canonical: `/perfume/${p.slug}` },
    openGraph: { images: p.images[0] ? [p.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings, { products }] = await Promise.all([getProductBySlug(slug), getSettings(), getCatalog()]);
  if (!product) notFound();

  const soldOut = product.stock <= 0;
  const related = products
    .filter((p) => p.id !== product.id && (p.family === product.family || p.brand_id === product.brand_id))
    .slice(0, 4);
  const whatsappText = soldOut ? buildRestockMessage(product) : buildQuestionMessage(product, effectivePrice(product));

  const specs = [
    product.brand && ["Marca", product.brand.name],
    product.volume_ml && ["Volume", `${product.volume_ml} ml`],
    product.concentration && ["Concentração", product.concentration],
    product.family && ["Família olfativa", product.family],
    ["Para", genderLabel(product.gender)],
  ].filter(Boolean) as [string, string][];

  const pyramid = [
    ["Saída", product.notes_top],
    ["Corpo", product.notes_heart],
    ["Fundo", product.notes_base],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-14">
      <JsonLd data={productJsonLd(product)} />
      <Link href="/perfumes" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-marrom">
        <ChevronLeft className="size-4" /> Perfumes
      </Link>

      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="mx-auto w-full max-w-md md:max-w-none">
          <ProductGallery images={product.images} alt={productSearchName(product)} />
        </div>

        <div className="md:pt-6">
          {product.brand && <p className="eyebrow text-dourado-escuro">{product.brand.name}</p>}
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          {product.volume_ml && <p className="mt-2 text-sm text-muted-foreground">{product.volume_ml} ml · {product.concentration ?? "Perfume"}</p>}

          <Price product={product} size="lg" className="mt-6" />
          <p className="mt-2 text-sm">
            {soldOut ? (
              <span className="text-destructive">Esgotado no momento</span>
            ) : product.stock <= settings.low_stock_threshold ? (
              <span className="text-[#9b4f4e]">Últimas {product.stock} {product.stock === 1 ? "unidade" : "unidades"}</span>
            ) : (
              <span className="text-muted-foreground">Em estoque</span>
            )}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <AddToCartButton item={toCartItem(product)} size="lg" className="h-12 sm:flex-1" />
            <a
              href={whatsappLink(settings.whatsapp_number, whatsappText)}
              target="_blank"
              rel="noopener"
              className="inline-flex h-12 items-center sm:flex-1 justify-center gap-2 rounded-full border border-marrom px-6 text-sm font-medium transition-colors hover:bg-marrom hover:text-marfim"
            >
              <MessageCircle className="size-4" /> {soldOut ? "Avise-me pelo WhatsApp" : "Tirar dúvida no WhatsApp"}
            </a>
          </div>

          {product.description && <p className="mt-9 whitespace-pre-line leading-relaxed text-marrom/90">{product.description}</p>}

          {pyramid.length > 0 && (
            <section className="mt-10">
              <h2 className="eyebrow mb-4 text-dourado-escuro">Pirâmide olfativa</h2>
              <ol className="relative space-y-4 border-l border-dourado/50 pl-6">
                {pyramid.map(([label, notes]) => (
                  <li key={label} className="relative">
                    <span className="absolute -left-[29px] top-1.5 size-2.5 rotate-45 bg-dourado" aria-hidden />
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-sm text-muted-foreground">{notes}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border text-sm">
            {specs.map(([k, v], i) => (
              <div key={k} className={`bg-white px-4 py-3 ${i === specs.length - 1 && specs.length % 2 ? "col-span-2" : ""}`}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="text-center font-display text-3xl">Você também pode gostar</h2>
          <Ornament className="mt-4" />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:flex lg:flex-wrap lg:justify-center lg:[&>*]:w-[calc(25%-18px)]">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} lowStock={settings.low_stock_threshold} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
