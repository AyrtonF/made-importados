/**
 * Dados de demonstração: usados quando o Supabase ainda não está configurado,
 * para o site poder ser visto e testado antes do cadastro real.
 */
import type { Banner, Brand, Category, Product, Settings } from "./types";

export const demoSettings: Settings = {
  whatsapp_number: "5581992892637", // número de teste do Ayrton
  instagram_handle: "made.importados",
  announcement: "Perfumes árabes e importados · Atendimento personalizado pelo WhatsApp",
  about_text:
    "A Made Importados nasceu da paixão pela perfumaria árabe: fragrâncias intensas, marcantes e de alta fixação, escolhidas uma a uma. Atendemos pelo WhatsApp para te ajudar a encontrar o perfume certo para cada momento.",
  delivery_text: "Entregamos em Recife e região metropolitana. Também enviamos para todo o Brasil; consulte o frete no WhatsApp.",
  low_stock_threshold: 3,
  usd_alert_threshold_pct: 3,
  usd_pass_through_pct: 60,
  usd_spread_pct: 0,
  usd_rounding: "ending90",
  usd_apply_to_promo: false,
  usd_dismissed_rate: null,
  reservation_hours: 24,
  max_qty_per_item: 3,
};

export const demoCategories: Category[] = [
  { id: "c-arabes", name: "Perfumes Árabes", slug: "perfumes-arabes", sort_order: 1 },
  { id: "c-oud", name: "Ouds e Amadeirados", slug: "ouds-e-amadeirados", sort_order: 2 },
  { id: "c-frescos", name: "Frescos e Aromáticos", slug: "frescos-e-aromaticos", sort_order: 3 },
];

export const demoBrands: Brand[] = [
  { id: "b-lattafa", name: "Lattafa", slug: "lattafa" },
  { id: "b-alhambra", name: "Maison Alhambra", slug: "maison-alhambra" },
  { id: "b-armaf", name: "Armaf", slug: "armaf" },
  { id: "b-afnan", name: "Afnan", slug: "afnan" },
  { id: "b-alharamain", name: "Al Haramain", slug: "al-haramain" },
  { id: "b-rasasi", name: "Rasasi", slug: "rasasi" },
  { id: "b-frenchavenue", name: "French Avenue", slug: "french-avenue" },
];

const base = {
  promo_price: null,
  promo_starts_at: null,
  promo_ends_at: null,
  featured: false,
  active: true,
  usd_pass_through: null,
  concentration: "Eau de Parfum",
  category_id: "c-arabes",
  usd_ref: 5.4,
};

/** Fotos em /public/produtos/<slug>.jpg (baixadas só para teste local). */
const img = (slug: string) => [`/produtos/${slug}.jpg`];

// Preços de exemplo, na faixa praticada no varejo brasileiro em dez/2026. A dona define os reais.
export const demoProducts: Product[] = [
  {
    ...base, id: "p01", slug: "lattafa-khamrah-100ml", images: img("lattafa-khamrah-100ml"),
    name: "Khamrah", brand_id: "b-lattafa", gender: "unissex", family: "Oriental Especiado", volume_ml: 100,
    description: "Doce, quente e envolvente. Tâmaras, canela e praliné sobre um fundo de baunilha e madeiras âmbar. Um dos árabes mais desejados do momento.",
    notes_top: "Canela, noz-moscada, bergamota", notes_heart: "Tâmaras, praliné, tuberosa, mahonial", notes_base: "Baunilha, fava tonka, benjoim, mirra, madeira âmbar",
    price: 329.9, promo_price: 299.9, stock: 8, featured: true, sort_order: 1, created_at: "2026-12-10T12:00:00Z",
  },
  {
    ...base, id: "p02", slug: "lattafa-khamrah-qahwa-100ml", images: img("lattafa-khamrah-qahwa-100ml"),
    name: "Khamrah Qahwa", brand_id: "b-lattafa", gender: "unissex", family: "Oriental Gourmand", volume_ml: 100,
    description: "A versão com café do Khamrah: especiarias, frutas cristalizadas e um fundo cremoso de baunilha e café torrado.",
    notes_top: "Canela, cardamomo, gengibre", notes_heart: "Praliné, frutas cristalizadas, flores brancas", notes_base: "Baunilha, café, fava tonka, benjoim, almíscar",
    price: 339.9, stock: 6, featured: true, sort_order: 2, created_at: "2026-12-12T12:00:00Z",
  },
  {
    ...base, id: "p03", slug: "maison-alhambra-salvo-100ml", images: img("maison-alhambra-salvo-100ml"),
    name: "Salvo", brand_id: "b-alhambra", gender: "masculino", family: "Aromático Fougère", volume_ml: 100, category_id: "c-frescos",
    description: "Fresco, apimentado e magnético. Bergamota e pimentas na saída, lavanda no coração e ambroxan no fundo. Versátil para o dia a dia.",
    notes_top: "Bergamota da Calábria, pimenta", notes_heart: "Pimenta de Sichuan, lavanda, pimenta-rosa, vetiver, gerânio", notes_base: "Ambroxan, cedro, láudano",
    price: 199.9, stock: 12, featured: true, sort_order: 3, created_at: "2026-12-08T12:00:00Z",
  },
  {
    ...base, id: "p04", slug: "armaf-club-de-nuit-intense-man-105ml", images: img("armaf-club-de-nuit-intense-man-105ml"),
    name: "Club de Nuit Intense Man", brand_id: "b-armaf", gender: "masculino", family: "Chipre Frutado", volume_ml: 105, concentration: "Eau de Toilette",
    description: "Abacaxi defumado, bétula e almíscar. Presença forte e projeção marcante, ótimo para noites e eventos.",
    notes_top: "Limão, abacaxi, bergamota, groselha-preta, maçã", notes_heart: "Bétula, jasmim, rosa", notes_base: "Almíscar, âmbar cinzento, patchouli, baunilha",
    price: 349.9, stock: 5, featured: true, sort_order: 4, created_at: "2026-12-05T12:00:00Z",
  },
  {
    ...base, id: "p05", slug: "lattafa-yara-100ml", images: img("lattafa-yara-100ml"),
    name: "Yara", brand_id: "b-lattafa", gender: "feminino", family: "Gourmand Floral", volume_ml: 100,
    description: "Cremoso e delicado, com orquídea, frutas tropicais e um fundo de baunilha que lembra chantilly.",
    notes_top: "Orquídea, heliotrópio, tangerina", notes_heart: "Acorde gourmand, frutas tropicais", notes_base: "Baunilha, almíscar, sândalo",
    price: 249.9, stock: 10, featured: true, sort_order: 5, created_at: "2026-12-11T12:00:00Z",
  },
  {
    ...base, id: "p06", slug: "lattafa-asad-100ml", images: img("lattafa-asad-100ml"),
    name: "Asad", brand_id: "b-lattafa", gender: "masculino", family: "Âmbar Especiado", volume_ml: 100,
    description: "Pimenta-preta, tabaco e baunilha. Intenso, quente e de alta fixação.",
    notes_top: "Pimenta-preta, abacaxi, tabaco", notes_heart: "Café, íris, patchouli", notes_base: "Baunilha, âmbar, benjoim, madeira seca",
    price: 229.9, promo_price: 199.9, stock: 9, featured: true, sort_order: 6, created_at: "2026-12-03T12:00:00Z",
  },
  {
    ...base, id: "p07", slug: "lattafa-badee-al-oud-oud-for-glory-100ml", images: img("lattafa-badee-al-oud-oud-for-glory-100ml"),
    name: "Badee Al Oud Oud for Glory", brand_id: "b-lattafa", gender: "unissex", family: "Oud Amadeirado", volume_ml: 100, category_id: "c-oud",
    description: "Oud marcante com açafrão e patchouli. Para quem quer a perfumaria árabe na sua forma mais tradicional.",
    notes_top: "Açafrão, noz-moscada, lavanda", notes_heart: "Oud, patchouli", notes_base: "Oud, almíscar, patchouli",
    price: 239.9, stock: 4, featured: true, sort_order: 7, created_at: "2026-12-01T12:00:00Z",
  },
  {
    ...base, id: "p08", slug: "afnan-9pm-100ml", images: img("afnan-9pm-100ml"),
    name: "9PM", brand_id: "b-afnan", gender: "masculino", family: "Oriental Baunilhado", volume_ml: 100,
    description: "Maçã, canela e baunilha: um masculino doce, moderno e muito elogiado em festas.",
    notes_top: "Maçã, canela, lavanda, bergamota", notes_heart: "Flor de laranjeira, lírio-do-vale", notes_base: "Baunilha, fava tonka, âmbar, patchouli",
    price: 289.9, stock: 0, featured: true, sort_order: 8, created_at: "2026-11-28T12:00:00Z",
  },
  {
    ...base, id: "p09", slug: "al-haramain-amber-oud-gold-edition-60ml", images: img("al-haramain-amber-oud-gold-edition-60ml"),
    name: "Amber Oud Gold Edition", brand_id: "b-alharamain", gender: "unissex", family: "Âmbar Frutado", volume_ml: 60, category_id: "c-oud",
    description: "Frutado e luminoso na saída, âmbar e almíscar no fundo. Um dos mais elogiados da casa Al Haramain.",
    notes_top: "Bergamota, notas verdes", notes_heart: "Melão, abacaxi, âmbar", notes_base: "Almíscar, baunilha, madeiras",
    price: 449.9, stock: 2, sort_order: 9, created_at: "2026-11-25T12:00:00Z",
  },
  {
    ...base, id: "p10", slug: "rasasi-hawas-for-him-100ml", images: img("rasasi-hawas-for-him-100ml"),
    name: "Hawas for Him", brand_id: "b-rasasi", gender: "masculino", family: "Aquático Aromático", volume_ml: 100, category_id: "c-frescos",
    description: "Fresco e aquático com um toque de canela. Versátil para o calor do dia a dia.",
    notes_top: "Maçã, bergamota, limão, canela", notes_heart: "Notas aquáticas, ameixa, flor de laranjeira", notes_base: "Âmbar cinzento, almíscar, madeira flutuante",
    price: 399.9, stock: 4, sort_order: 10, created_at: "2026-11-20T12:00:00Z",
  },
  {
    ...base, id: "p11", slug: "lattafa-fakhar-black-100ml", images: img("lattafa-fakhar-black-100ml"),
    name: "Fakhar Black", brand_id: "b-lattafa", gender: "masculino", family: "Aromático Amadeirado", volume_ml: 100, category_id: "c-frescos",
    description: "Elegante e versátil: maçã e gengibre na saída, lavanda no coração e fundo amadeirado com fava tonka.",
    notes_top: "Maçã, gengibre, bergamota", notes_heart: "Lavanda, sálvia, gerânio, zimbro", notes_base: "Fava tonka, vetiver, âmbar, cedro",
    price: 219.9, stock: 7, sort_order: 11, created_at: "2026-12-14T12:00:00Z",
  },
  {
    ...base, id: "p12", slug: "lattafa-ana-abiyedh-60ml", images: img("lattafa-ana-abiyedh-60ml"),
    name: "Ana Abiyedh", brand_id: "b-lattafa", gender: "unissex", family: "Almiscarado", volume_ml: 60,
    description: "Almíscar branco limpo e macio, com sensação de pele perfumada. Discreto e muito confortável.",
    notes_top: "Pimenta-rosa, aldeídos", notes_heart: "Jasmim, rosa, íris", notes_base: "Almíscar branco, âmbar, sândalo",
    price: 169.9, stock: 11, sort_order: 12, created_at: "2026-11-15T12:00:00Z",
  },
  {
    ...base, id: "p13", slug: "lattafa-eclaire-100ml", images: img("lattafa-eclaire-100ml"),
    name: "Éclaire", brand_id: "b-lattafa", gender: "feminino", family: "Gourmand", volume_ml: 100,
    description: "Caramelo, leite e mel sobre baunilha: um gourmand feminino, cremoso e viciante.",
    notes_top: "Caramelo, leite, açúcar", notes_heart: "Mel, flores brancas", notes_base: "Baunilha, praliné, almíscar",
    price: 279.9, promo_price: 249.9, stock: 3, sort_order: 13, created_at: "2026-12-15T12:00:00Z",
  },
  {
    ...base, id: "p14", slug: "french-avenue-liquid-brun-100ml", images: img("french-avenue-liquid-brun-100ml"),
    name: "Liquid Brun", brand_id: "b-frenchavenue", gender: "masculino", family: "Âmbar Baunilhado", volume_ml: 100,
    description: "Canela, cardamomo e baunilha bourbon com fundo amadeirado e âmbar. Sofisticado e quente.",
    notes_top: "Canela, cardamomo, flor de laranjeira, bergamota", notes_heart: "Elemi, praliné", notes_base: "Baunilha bourbon, âmbar, madeira de guaiaco, almíscar",
    price: 379.9, stock: 5, sort_order: 14, created_at: "2026-12-16T12:00:00Z",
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
