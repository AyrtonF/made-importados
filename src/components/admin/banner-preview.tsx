"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BannerSlide, type BannerContent } from "@/components/site/banner-slide";
import { cn } from "@/lib/utils";

/** Telas simuladas. A altura importa: no celular o banner ocupa parte da altura da tela. */
const SCREENS = {
  desktop: { label: "Computador", width: 1440, height: 900 },
  mobile: { label: "Celular", width: 390, height: 844 },
};

/** Prévia ao vivo do banner, com o mesmo componente da loja. */
export function BannerPreview({ banner, className }: { banner: BannerContent; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-start", className)}>
      <Screen screen="desktop" banner={banner} className="w-full sm:w-auto sm:flex-[2.32]" />
      <Screen screen="mobile" banner={banner} className="w-40 sm:w-auto sm:flex-[0.64]" />
    </div>
  );
}

/**
 * O iframe tem a largura real da tela simulada, então as regras responsivas da loja
 * valem dentro dele; depois ele é reduzido para caber no painel.
 */
function Screen({ screen, banner, className }: { screen: keyof typeof SCREENS; banner: BannerContent; className?: string }) {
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

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div ref={box} inert className="relative w-full overflow-hidden rounded-lg bg-ebano" style={{ aspectRatio: `${width} / ${slideHeight}` }}>
        <iframe
          title={`Prévia do banner: ${label}`}
          srcDoc="<!doctype html><html lang='pt-BR'><head></head><body></body></html>"
          onLoad={(e) => prepare(e.currentTarget.contentDocument)}
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0"
          style={{ width, height: Math.max(height, slideHeight), transform: `scale(${scale})` }}
        />
        {body && createPortal(<div ref={setSlide}><BannerSlide banner={banner} preview priority /></div>, body)}
      </div>
    </div>
  );
}
