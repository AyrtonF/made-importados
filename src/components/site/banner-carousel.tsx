"use client";

import Autoplay from "embla-carousel-autoplay";
import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BannerSlide } from "./banner-slide";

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
