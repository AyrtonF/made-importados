import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/perfumes") },
    { url: absoluteUrl("/sobre") },
    ...products.map((p) => ({ url: absoluteUrl(`/perfume/${p.slug}`), lastModified: p.updated_at ?? p.created_at })),
  ];
}
