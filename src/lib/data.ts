import "server-only";
import { demoBanners, demoBrands, demoCategories, demoProducts, demoSettings } from "./demo-data";
import { getPublicClient } from "./supabase/public";
import { isSupabaseConfigured } from "./supabase/config";
import type { Availability, Banner, Brand, Category, Product, ProductView, Settings } from "./types";

// O papel anônimo só lê estas colunas (grants no schema.sql): os dados do dólar são da administradora.
const PRODUCT_COLUMNS =
  "id,name,slug,brand_id,category_id,gender,family,volume_ml,concentration,description,notes_top,notes_heart,notes_base,images,price,promo_price,promo_starts_at,promo_ends_at,stock,featured,active,sort_order,created_at,updated_at";
const SETTINGS_COLUMNS =
  "whatsapp_number,instagram_handle,announcement,about_text,delivery_text,low_stock_threshold,reservation_hours,max_qty_per_item";

function attach(products: Product[], brands: Brand[], categories: Category[], availability: Availability[] = []): ProductView[] {
  const a = new Map(availability.map((x) => [x.product_id, x]));
  const b = new Map(brands.map((x) => [x.id, x]));
  const c = new Map(categories.map((x) => [x.id, x]));
  return products.map((p) => ({
    ...p,
    price: Number(p.price),
    promo_price: p.promo_price == null ? null : Number(p.promo_price),
    usd_ref: null,
    usd_pass_through: null,
    brand: p.brand_id ? (b.get(p.brand_id) ?? null) : null,
    category: p.category_id ? (c.get(p.category_id) ?? null) : null,
    // Na vitrine, estoque = disponível (já sem o que está reservado em pedidos aguardando)
    stock: a.get(p.id)?.available ?? p.stock,
    reserved: a.get(p.id)?.reserved ?? 0,
  }));
}

export async function getSettings(): Promise<Settings> {
  if (!isSupabaseConfigured) return demoSettings;
  const { data, error } = await getPublicClient().from("settings").select(SETTINGS_COLUMNS).eq("id", 1).single();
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
  const [products, categories, brands, availability] = await Promise.all([
    supabase.from("products").select(PRODUCT_COLUMNS).eq("active", true).order("sort_order").order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("brands").select("*").order("name"),
    supabase.rpc("product_availability", undefined, { get: true }),
  ]);
  if (products.error) throw products.error;
  // Sem a função, mostra o estoque bruto; create_order ainda barra o excesso.
  if (availability.error) console.error("product_availability:", availability.error.message);
  return {
    products: attach(
      (products.data ?? []) as Product[],
      (brands.data ?? []) as Brand[],
      (categories.data ?? []) as Category[],
      (availability.data ?? []) as Availability[],
    ),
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
