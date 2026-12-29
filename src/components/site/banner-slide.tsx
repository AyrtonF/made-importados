import Link from "next/link";
import type { BannerDevice } from "@/lib/banners";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";

export type BannerContent = Pick<Banner, "title" | "subtitle" | "cta_label" | "cta_href" | "image_desktop" | "image_mobile">;

// Imagem de 1 px: evita baixar o banner no aparelho em que ele está escondido.
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const CTA_CLASS =
  "mt-9 sm:max-xl:mt-6 deitado:mt-5! deitado:h-11! inline-flex h-12 items-center justify-center rounded-full border border-dourado px-8 text-sm tracking-wider text-marfim transition-colors hover:bg-dourado hover:text-ebano";

/** Usado na loja e na prévia do painel (preview), para as duas ficarem sempre iguais. */
export function BannerSlide({ banner, priority = false, preview = false, only }: { banner: BannerContent; priority?: boolean; preview?: boolean; only?: BannerDevice }) {
  const hasImage = Boolean(banner.image_desktop || banner.image_mobile);
  return (
    <div
      className={cn(
        "relative isolate flex h-[72svh] max-h-[680px] min-h-[480px] w-full items-center overflow-hidden bg-ebano sm:h-auto sm:max-h-none",
        // Com imagem, o tablet segue a proporção dela (1920 × 800) para não cortar as laterais.
        hasImage ? "sm:min-h-[41.667vw] xl:min-h-[620px]" : "sm:min-h-[560px] lg:min-h-[620px]",
        // Celular deitado: cabe na tela junto com o cabeçalho (5rem).
        "deitado:min-h-[calc(100svh-5rem)]!",
      )}
    >
      {hasImage ? (
        <picture>
          {only && <source media={only === "mobile" ? "(min-width: 768px)" : "(max-width: 767px)"} srcSet={BLANK} />}
          {banner.image_mobile && <source media="(max-width: 767px)" srcSet={banner.image_mobile} />}
          <img
            src={banner.image_desktop ?? banner.image_mobile ?? ""}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        </picture>
      ) : (
        <>
          <div className="pattern-star absolute inset-0 -z-20 opacity-[0.12]" aria-hidden />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,rgba(201,166,107,0.22),transparent_55%)]" aria-hidden />
          {/* arco decorativo */}
          <div className="arch absolute bottom-0 right-[6%] -z-10 hidden h-[82%] w-[30%] border border-dourado/40 lg:block" aria-hidden />
          <div className="arch absolute bottom-0 right-[8%] -z-10 hidden h-[76%] w-[26%] bg-gradient-to-b from-rose/25 to-transparent lg:block" aria-hidden />
        </>
      )}
      {hasImage && <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ebano/80 via-ebano/30 to-transparent sm:bg-gradient-to-r sm:from-ebano/75 sm:via-ebano/30" aria-hidden />}
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:max-xl:py-8 lg:px-8 deitado:py-5!">
        <div className="max-w-xl text-center sm:text-left">
          <p className="eyebrow mb-5 text-dourado sm:max-xl:mb-4 deitado:mb-3!">Made Importados</p>
          {banner.title && <h1 className="font-display text-5xl leading-[1.05] text-marfim lg:text-6xl xl:text-7xl deitado:text-4xl!">{banner.title}</h1>}
          {banner.subtitle && <p className="mt-6 text-base leading-relaxed text-marfim/80 sm:text-lg sm:max-xl:mt-4 deitado:mt-3! deitado:text-base!">{banner.subtitle}</p>}
          {banner.cta_label && banner.cta_href && (
            // Na prévia o link ainda está sendo digitado: mostra só a aparência.
            preview ? <span className={CTA_CLASS}>{banner.cta_label}</span> : <Link href={banner.cta_href} className={CTA_CLASS}>{banner.cta_label}</Link>
          )}
        </div>
      </div>
    </div>
  );
}
