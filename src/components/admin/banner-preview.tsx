"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EyeOff } from "lucide-react";
import { BannerSlide, type BannerContent } from "@/components/site/banner-slide";
import { bannerShowsOn, type BannerDevice, type BannerImages } from "@/lib/banners";
import { cn } from "@/lib/utils";

/** Telas simuladas. A altura importa: no celular o banner ocupa parte da altura da tela. */
const SCREENS = {
  desktop: { label: "Computador", width: 1920, height: 950 },
  mobile: { label: "Celular", width: 390, height: 844 },
};

/**
 * Prévia ao vivo do banner, com o mesmo componente da loja. O iframe tem a largura real
 * da tela simulada, então as regras responsivas valem dentro dele; depois ele é reduzido.
 */
export function BannerPreview({ screen, banner, className }: { screen: BannerDevice; banner: BannerContent & BannerImages; className?: string }) {
  const { label, width, height } = SCREENS[screen];
  const box = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [slide, setSlide] = useState<HTMLElement | null>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const [slideHeight, setSlideHeight] = useState(screen === "desktop" ? 620 : 608);

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setBoxWidth(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!slide) return;
    const ro = new ResizeObserver(() => slide.offsetHeight > 0 && setSlideHeight(slide.offsetHeight));
    ro.observe(slide);
    return () => ro.disconnect();
  }, [slide]);

  // Leva os estilos e as fontes do site para dentro do iframe.
  const prepare = (doc: Document | null) => {
    if (!doc) return;
    doc.documentElement.className = document.documentElement.className;
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((n) => doc.head.appendChild(doc.importNode(n, true)));
    setBody(doc.body);
  };

  const scale = boxWidth / width;
  const hidden = !bannerShowsOn(banner, screen);

  return (
    <div className={cn("min-w-0", className)}>
      <p className="mb-1.5 text-xs text-muted-foreground">{label}</p>
      <div ref={box} inert className={cn("relative w-full overflow-hidden rounded-lg", hidden ? "bg-rose-nevoa" : "bg-ebano")} style={{ aspectRatio: `${width} / ${slideHeight}` }}>
        <iframe
          title={`Prévia do banner: ${label}`}
          srcDoc="<!doctype html><html lang='pt-BR'><head></head><body></body></html>"
          onLoad={(e) => prepare(e.currentTarget.contentDocument)}
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0"
          style={{ width, height: Math.max(height, slideHeight), transform: `scale(${scale})` }}
        />
        {body && createPortal(<div ref={setSlide}><BannerSlide banner={banner} preview priority /></div>, body)}
        {hidden && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-rose-nevoa p-3 text-center text-marrom">
            <EyeOff className="size-6 text-muted-foreground" />
            <p className="text-sm font-medium">Este banner não aparece no {label.toLowerCase()}</p>
          </div>
        )}
      </div>
    </div>
  );
}
