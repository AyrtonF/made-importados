import type { Banner } from "./types";

export type BannerDevice = "desktop" | "mobile";
export type BannerImages = Pick<Banner, "image_desktop" | "image_mobile" | "reuse_on_desktop" | "reuse_on_mobile">;

/**
 * O banner aparece neste aparelho? Com imagem própria, sim. Sem ela, só se a administradora
 * deixou usar a do outro aparelho. Sem nenhuma imagem, o fundo padrão serve para os dois.
 */
export function bannerShowsOn(b: BannerImages, device: BannerDevice): boolean {
  const [own, other, reuse] =
    device === "mobile" ? [b.image_mobile, b.image_desktop, b.reuse_on_mobile] : [b.image_desktop, b.image_mobile, b.reuse_on_desktop];
  // Só false esconde: enquanto as colunas não existirem no banco, tudo aparece como antes.
  return Boolean(own) || !other || reuse !== false;
}

/** Ocupa o topo da loja no aparelho em que nenhum banner aparece. */
export const DEFAULT_BANNER: Banner = {
  id: "padrao",
  title: "Perfumaria árabe e importada",
  subtitle: "",
  cta_label: "Ver coleção",
  cta_href: "/perfumes",
  image_desktop: null,
  image_mobile: null,
  reuse_on_desktop: true,
  reuse_on_mobile: true,
  sort_order: 0,
  active: true,
  starts_at: null,
  ends_at: null,
};
