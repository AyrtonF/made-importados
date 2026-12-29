export type Gender = "feminino" | "masculino" | "unissex";
export type Rounding = "ending90" | "integer" | "none";
export type OrderStatus = "novo" | "confirmado" | "cancelado";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand_id: string | null;
  category_id: string | null;
  gender: Gender;
  family: string | null;
  volume_ml: number | null;
  concentration: string | null;
  description: string;
  notes_top: string | null;
  notes_heart: string | null;
  notes_base: string | null;
  images: string[];
  price: number;
  promo_price: number | null;
  promo_starts_at: string | null;
  promo_ends_at: string | null;
  stock: number;
  featured: boolean;
  active: boolean;
  sort_order: number;
  usd_ref: number | null;
  usd_pass_through: number | null;
  created_at: string;
  updated_at?: string;
}

/** Produto com marca e categoria já resolvidas, para a vitrine. */
export interface ProductView extends Product {
  brand: Brand | null;
  category: Category | null;
  /** Unidades presas em pedidos aguardando; na vitrine, `stock` já vem sem elas. */
  reserved: number;
}

/** Linha da função product_availability() do banco. */
export interface Availability {
  product_id: string;
  reserved: number;
  available: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  cta_label: string | null;
  cta_href: string | null;
  image_desktop: string | null;
  image_mobile: string | null;
  /** Sem imagem própria, usa a do outro aparelho; false esconde o banner ali. */
  reuse_on_desktop: boolean;
  reuse_on_mobile: boolean;
  sort_order: number;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

/** Configurações que a vitrine pode ler. */
export interface Settings {
  whatsapp_number: string;
  instagram_handle: string;
  announcement: string;
  about_text: string;
  delivery_text: string;
  low_stock_threshold: number;
  /** Horas até a reserva de um pedido não concluído expirar. */
  reservation_hours: number;
  /** Máximo de unidades do mesmo produto em cada pedido. */
  max_qty_per_item: number;
}

/** Linha completa de settings; os campos do dólar só a administradora lê. */
export interface AdminSettings extends Settings {
  usd_alert_threshold_pct: number;
  usd_pass_through_pct: number;
  usd_spread_pct: number;
  usd_rounding: Rounding;
  usd_apply_to_promo: boolean;
  usd_dismissed_rate: number | null;
}

export interface OrderLine {
  product_id: string;
  name: string;
  volume_ml: number | null;
  quantity: number;
  unit_price: number;
  promo: boolean;
}

export interface Order {
  id: number;
  customer_name: string;
  delivery_method: "entrega" | "retirada";
  location: string | null;
  notes: string | null;
  items: OrderLine[];
  subtotal: number;
  status: OrderStatus;
  created_at: string;
  expires_at: string | null;
  confirmed_at: string | null;
}

export interface UsdRate {
  id: number;
  rate: number;
  source: string;
  fetched_at: string;
}

export interface PriceAdjustment {
  id: number;
  rate: number;
  items: {
    product_id: string;
    name: string;
    old_price: number;
    new_price: number;
    old_promo: number | null;
    new_promo: number | null;
    old_usd_ref: number | null;
  }[];
  created_at: string;
  reverted_at: string | null;
}
