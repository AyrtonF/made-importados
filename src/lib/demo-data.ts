/**
 * Dados de demonstração: usados quando o Supabase ainda não está configurado,
 * para o site poder ser visto e testado antes do cadastro real.
 */
import type { Banner, Brand, Category, Product, Settings } from "./types";

export const demoSettings: Settings = {
  whatsapp_number: "5581999999999",
  instagram_handle: "made.importados",
  announcement: "Perfumes árabes e importados · Atendimento personalizado pelo WhatsApp",
  about_text:
    "A Made Importados nasceu da paixão pela perfumaria árabe: fragrâncias intensas, marcantes e de alta fixação, escolhidas uma a uma. Atendemos pelo WhatsApp para te ajudar a encontrar o perfume certo para cada momento.",
  delivery_text: "Entregamos em Recife e região metropolitana. Também enviamos para todo o Brasil; consulte o frete no WhatsApp.",
  low_stock_threshold: 3,
  usd_alert_threshold_pct: 3,
  usd_pass_through_pct: 100,
  usd_spread_pct: 0,
  usd_rounding: "ending90",
  usd_apply_to_promo: false,
  usd_dismissed_rate: null,
};

export const demoCategories: Category[] = [
  { id: "c-arabes", name: "Perfumes Árabes", slug: "perfumes-arabes", sort_order: 1 },
  { id: "c-importados", name: "Importados", slug: "importados", sort_order: 2 },
  { id: "c-body", name: "Body Splash", slug: "body-splash", sort_order: 3 },
];

export const demoBrands: Brand[] = [
  { id: "b-lattafa", name: "Lattafa", slug: "lattafa" },
  { id: "b-alharamain", name: "Al Haramain", slug: "al-haramain" },
  { id: "b-armaf", name: "Armaf", slug: "armaf" },
  { id: "b-afnan", name: "Afnan", slug: "afnan" },
  { id: "b-rasasi", name: "Rasasi", slug: "rasasi" },
];

const base = {
  images: [] as string[],
  promo_price: null,
  promo_starts_at: null,
  promo_ends_at: null,
  featured: false,
  active: true,
  usd_pass_through: null,
  created_at: "2026-12-01T12:00:00Z",
  concentration: "Eau de Parfum",
  category_id: "c-arabes",
};

export const demoProducts: Product[] = [
  {
    ...base,
    id: "p1", name: "Khamrah", slug: "lattafa-khamrah-100ml", brand_id: "b-lattafa",
    gender: "unissex", family: "Oriental Especiado", volume_ml: 100,
    description: "Doce, quente e envolvente. Tâmaras, canela e baunilha sobre um fundo amadeirado e cremoso, ideal para noites frias.",
    notes_top: "Canela, noz-moscada, bergamota", notes_heart: "Tâmaras, praliné, tuberosa", notes_base: "Baunilha, fava tonka, benjoim, mirra",
    price: 299.9, promo_price: 269.9, stock: 8, featured: true, sort_order: 1, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p2", name: "Yara", slug: "lattafa-yara-100ml", brand_id: "b-lattafa",
    gender: "feminino", family: "Gourmand Floral", volume_ml: 100,
    description: "Cremoso e delicado, com orquídea, frutas tropicais e um fundo de baunilha que lembra chantilly.",
    notes_top: "Orquídea, heliotrópio, tangerina", notes_heart: "Acorde gourmand, frutas tropicais", notes_base: "Baunilha, almíscar, sândalo",
    price: 249.9, stock: 12, featured: true, sort_order: 2, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p3", name: "Amber Oud Gold Edition", slug: "al-haramain-amber-oud-gold-60ml", brand_id: "b-alharamain",
    gender: "unissex", family: "Âmbar Frutado", volume_ml: 60,
    description: "Frutado e luminoso na saída, âmbar e almíscar no fundo. Um dos mais elogiados da casa Al Haramain.",
    notes_top: "Bergamota, notas verdes", notes_heart: "Melão, abacaxi, âmbar", notes_base: "Almíscar, baunilha, madeiras",
    price: 459.0, stock: 2, featured: true, sort_order: 3, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p4", name: "Club de Nuit Intense Man", slug: "armaf-club-de-nuit-intense-man-105ml", brand_id: "b-armaf",
    gender: "masculino", family: "Chipre Frutado", volume_ml: 105, concentration: "Eau de Toilette",
    description: "Abacaxi defumado, bétula e almíscar. Presença forte, ótimo para eventos e noites.",
    notes_top: "Limão, abacaxi, bergamota, groselha", notes_heart: "Bétula, jasmim, rosa", notes_base: "Almíscar, âmbar cinzento, patchouli, baunilha",
    price: 329.9, stock: 6, sort_order: 4, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p5", name: "9PM", slug: "afnan-9pm-100ml", brand_id: "b-afnan",
    gender: "masculino", family: "Oriental Baunilhado", volume_ml: 100,
    description: "Maçã, canela e baunilha: um masculino doce, moderno e muito elogiado em festas.",
    notes_top: "Maçã, canela, lavanda, bergamota", notes_heart: "Flor de laranjeira, lírio-do-vale", notes_base: "Baunilha, fava tonka, âmbar, patchouli",
    price: 279.9, stock: 0, sort_order: 5, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p6", name: "Hawas for Him", slug: "rasasi-hawas-for-him-100ml", brand_id: "b-rasasi",
    gender: "masculino", family: "Aquático Aromático", volume_ml: 100, concentration: "Eau de Parfum", category_id: "c-importados",
    description: "Fresco e aquático com um toque de canela. Versátil para o calor do dia a dia.",
    notes_top: "Maçã, bergamota, limão, canela", notes_heart: "Notas aquáticas, ameixa, flor de laranjeira", notes_base: "Âmbar cinzento, almíscar, madeira flutuante",
    price: 389.9, stock: 4, sort_order: 6, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p7", name: "Asad", slug: "lattafa-asad-100ml", brand_id: "b-lattafa",
    gender: "masculino", family: "Âmbar Especiado", volume_ml: 100,
    description: "Pimenta-preta, tabaco e baunilha. Intenso e de alta fixação.",
    notes_top: "Pimenta-preta, abacaxi, tabaco", notes_heart: "Café, íris, patchouli", notes_base: "Baunilha, âmbar, benjoim, madeira seca",
    price: 219.9, promo_price: 199.9, stock: 10, sort_order: 7, usd_ref: 5.4,
  },
  {
    ...base,
    id: "p8", name: "Badee Al Oud Amethyst", slug: "lattafa-badee-al-oud-amethyst-100ml", brand_id: "b-lattafa",
    gender: "unissex", family: "Floral Amadeirado", volume_ml: 100,
    description: "Rosa, frutas vermelhas e oud macio. Elegante e marcante na medida.",
    notes_top: "Frutas vermelhas, pimenta-rosa", notes_heart: "Rosa, jasmim", notes_base: "Oud, baunilha, almíscar",
    price: 239.9, stock: 5, sort_order: 8, usd_ref: 5.4,
  },
];

export const demoBanners: Banner[] = [
  {
    id: "bn1",
    title: "A arte da perfumaria árabe",
    subtitle: "Fragrâncias intensas, de alta fixação, selecionadas uma a uma.",
    cta_label: "Conhecer a coleção",
    cta_href: "/perfumes",
    image_desktop: null,
    image_mobile: null,
    sort_order: 1,
    active: true,
    starts_at: null,
    ends_at: null,
  },
  {
    id: "bn2",
    title: "Promoções da estação",
    subtitle: "Clássicos árabes com preço especial por tempo limitado.",
    cta_label: "Ver promoções",
    cta_href: "/perfumes?promo=1",
    image_desktop: null,
    image_mobile: null,
    sort_order: 2,
    active: true,
    starts_at: null,
    ends_at: null,
  },
];
