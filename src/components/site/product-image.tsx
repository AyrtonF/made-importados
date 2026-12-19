"use client";

import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Foto do produto dentro da moldura em arco. Sem foto cadastrada, desenha um
 * frasco estilizado para o layout não quebrar.
 */
export function ProductImage({
  src,
  alt,
  className,
  priority = false,
  sizes,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  // a imagem pode falhar antes da hidratação, quando o onError ainda não existe
  const checkLoaded = useCallback((el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <div className={cn("arch relative aspect-[4/5] overflow-hidden bg-rose-nevoa", className)}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={checkLoaded}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-contain p-[9%] mix-blend-multiply transition-transform duration-700 group-hover:scale-[1.04]"
        />
      ) : (
        <BottlePlaceholder />
      )}
    </div>
  );
}

function BottlePlaceholder() {
  return (
    <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full" role="img" aria-label="Foto em breve">
      <defs>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#e9d6cf" />
          <stop offset="0.5" stopColor="#f7ede9" />
          <stop offset="1" stopColor="#dcc3ba" />
        </linearGradient>
        <linearGradient id="cap" x1="0" x2="1">
          <stop offset="0" stopColor="#a8854a" />
          <stop offset="0.5" stopColor="#d9bd86" />
          <stop offset="1" stopColor="#9a7a43" />
        </linearGradient>
      </defs>
      <rect x="84" y="52" width="32" height="34" rx="3" fill="url(#cap)" />
      <rect x="92" y="84" width="16" height="12" fill="#cbb08a" />
      <path d="M62 100 Q100 88 138 100 L146 196 Q100 212 54 196 Z" fill="url(#glass)" stroke="#c9a66b" strokeWidth="1.2" />
      <rect x="76" y="132" width="48" height="30" rx="2" fill="none" stroke="#c9a66b" strokeWidth="0.8" />
      <text x="100" y="151" textAnchor="middle" fontSize="9" letterSpacing="2" fill="#8a6a35" fontFamily="serif">MADE</text>
    </svg>
  );
}
