"use client";

import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [autoplay] = useState(() => Autoplay({ delay: 6000, stopOnInteraction: true }));

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  if (banners.length === 0) return null;

  return (
    <section aria-roledescription="carrossel" aria-label="Destaques" className="relative">
      <Carousel setApi={setApi} opts={{ loop: banners.length > 1 }} plugins={banners.length > 1 ? [autoplay] : []}>
        <CarouselContent className="ml-0">
          {banners.map((b, i) => (
            <CarouselItem key={b.id} className="pl-0">
              <BannerSlide banner={b} priority={i === 0} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              onClick={() => api?.scrollTo(i)}
              aria-label={`Ir para o destaque ${i + 1}`}
              aria-current={current === i}
              className={cn("h-1.5 rounded-full transition-all", current === i ? "w-8 bg-dourado" : "w-3 bg-marfim/50")}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function BannerSlide({ banner, priority }: { banner: Banner; priority: boolean }) {
  const hasImage = Boolean(banner.image_desktop || banner.image_mobile);
  return (
    <div className="relative isolate flex h-[72svh] max-h-[680px] min-h-[480px] items-center overflow-hidden bg-ebano sm:h-auto sm:max-h-none sm:min-h-[560px] lg:min-h-[620px]">
      {hasImage ? (
        <picture>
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
      <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8">
        <div className="max-w-xl text-center sm:text-left">
          <p className="eyebrow mb-5 text-dourado">Made Importados</p>
          {banner.title && <h1 className="font-display text-5xl leading-[1.05] text-marfim sm:text-6xl lg:text-7xl">{banner.title}</h1>}
          {banner.subtitle && <p className="mt-6 text-base leading-relaxed text-marfim/80 sm:text-lg">{banner.subtitle}</p>}
          {banner.cta_label && banner.cta_href && (
            <Link
              href={banner.cta_href}
              className="mt-9 inline-flex h-12 items-center justify-center rounded-full border border-dourado px-8 text-sm tracking-wider text-marfim transition-colors hover:bg-dourado hover:text-ebano"
            >
              {banner.cta_label}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
