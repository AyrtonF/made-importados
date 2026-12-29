"use client";

import Autoplay from "embla-carousel-autoplay";
import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { bannerShowsOn, DEFAULT_BANNER, type BannerDevice } from "@/lib/banners";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BannerSlide } from "./banner-slide";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const pick = (device: BannerDevice) => {
    const list = banners.filter((b) => bannerShowsOn(b, device));
    return list.length > 0 ? list : [DEFAULT_BANNER];
  };
  const desktop = pick("desktop");
  const mobile = pick("mobile");

  // A página é a mesma para todos os aparelhos; só quando as listas diferem saem dois carrosséis, e o CSS mostra um.
  if (desktop.length === mobile.length && desktop.every((b, i) => b.id === mobile[i].id)) return <Slides banners={desktop} />;
  return (
    <>
      <Slides banners={mobile} only="mobile" className="md:hidden" />
      <Slides banners={desktop} only="desktop" className="hidden md:block" />
    </>
  );
}

function Slides({ banners, only, className }: { banners: Banner[]; only?: BannerDevice; className?: string }) {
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

  return (
    <section aria-roledescription="carrossel" aria-label="Destaques" className={cn("relative", className)}>
      <Carousel setApi={setApi} opts={{ loop: banners.length > 1 }} plugins={banners.length > 1 ? [autoplay] : []}>
        <CarouselContent className="ml-0">
          {banners.map((b, i) => (
            <CarouselItem key={b.id} className="flex pl-0">
              <BannerSlide banner={b} priority={i === 0} only={only} />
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
