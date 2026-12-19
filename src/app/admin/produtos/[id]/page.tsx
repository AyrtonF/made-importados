"use client";

import { use } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import type { Product } from "@/lib/types";
import { sb, useLoad } from "@/lib/admin/client";

export default function EditarProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error } = useLoad(async () => {
    const { data, error } = await sb().from("products").select("*").eq("id", id).single();
    if (error) throw error;
    return { ...data, price: Number(data.price), promo_price: data.promo_price == null ? null : Number(data.promo_price), usd_ref: data.usd_ref == null ? null : Number(data.usd_ref) } as Product;
  }, [id]);

  return (
    <>
      <PageHeader title={data?.name ?? "Editar produto"} />
      {loading && <p className="text-muted-foreground">Carregando...</p>}
      {error && <p className="text-destructive">{error}</p>}
      {data && <ProductForm product={data} />}
    </>
  );
}
