import "server-only";
import { demoBanners, demoBrands, demoCategories, demoProducts, demoSettings } from "./demo-data";
import { getPublicClient } from "./supabase/public";
import { isSupabaseConfigured } from "./supabase/config";
import type { Banner, Brand, Category, Product, ProductView, Settings } from "./types";

function attach(products: Product[], brands: Brand[], categories: Category[]): ProductView[] {
  const b = new Map(brands.map((x) => [x.id, x]));
  const c = new Map(categories.map((x) => [x.id, x]));
  return products.map((p) => ({
    ...p,
    price: Number(p.price),
    promo_price: p.promo_price == null ? null : Number(p.promo_price),
    usd_ref: p.usd_ref == null ? null : Number(p.usd_ref),
    brand: p.brand_id ? (b.get(p.brand_id) ?? null) : null,
    category: p.category_id ? (c.get(p.category_id) ?? null) : null,
  }));
}

export async function getSettings(): Promise<Settings> {
  if (!isSupabaseConfigured) return demoSettings;
  const { data, error } = await getPublicClient().from("settings").select("*").eq("id", 1).single();
  if (error || !data) return demoSettings;
  return data as Settings;
}

export interface Catalog {
  products: ProductView[];
  categories: Category[];
  brands: Brand[];
}

export async function getCatalog(): Promise<Catalog> {
  if (!isSupabaseConfigured) {
    return {
      products: attach(demoProducts, demoBrands, demoCategories),
      categories: demoCategories,
      brands: demoBrands,
    };
  }
  const supabase = getPublicClient();
  const [products, categories, brands] = await Promise.all([
    supabase.from("products").select("*").eq("active", true).order("sort_order").order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("brands").select("*").order("name"),
  ]);
  if (products.error) throw products.error;
  return {
    products: attach((products.data ?? []) as Product[], (brands.data ?? []) as Brand[], (categories.data ?? []) as Category[]),
    categories: (categories.data ?? []) as Category[],
    brands: (brands.data ?? []) as Brand[],
  };
}

export async function getProductBySlug(slug: string): Promise<ProductView | null> {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getBanners(): Promise<Banner[]> {
  const now = new Date();
  const inWindow = (b: Banner) =>
    b.active && (!b.starts_at || new Date(b.starts_at) <= now) && (!b.ends_at || new Date(b.ends_at) > now);
  if (!isSupabaseConfigured) return demoBanners.filter(inWindow);
  const { data } = await getPublicClient().from("banners").select("*").eq("active", true).order("sort_order");
  return ((data ?? []) as Banner[]).filter(inWindow);
}
