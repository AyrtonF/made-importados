/**
 * Nome e textos da loja que aparecem no Google e nos links compartilhados.
 * Trocar SITE_NAME muda todos os títulos de uma vez. O nome desenhado na tela
 * fica em logo.tsx, footer.tsx, banner-slide.tsx, sobre/page.tsx e lib/whatsapp.ts.
 */
export const SITE_NAME = "Made Importados";
export const SITE_TITLE = `Perfumes árabes e importados · ${SITE_NAME}`;
export const SITE_DESCRIPTION =
  "Perfumes árabes e importados com preço e estoque no site. Monte sua sacola e envie o pedido pelo WhatsApp.";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/**
 * false = todas as páginas pedem ao Google para não aparecer na busca.
 * Passar para true quando os produtos, as fotos, o WhatsApp e o nome forem os definitivos.
 */
export const SITE_INDEXABLE: boolean = false;
