"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, uploadImage } from "@/lib/admin/client";
import { cn } from "@/lib/utils";

/**
 * Uma única imagem de banner, com prévia na proporção em que ela aparece no site.
 * A largura vem de quem usa (className); nada abaixo da prévia muda essa largura.
 */
export function BannerImageField({
  label,
  width,
  height,
  value,
  onChange,
  className,
}: {
  label: string;
  width: number;
  height: number;
  value: string | null;
  onChange: (url: string | null) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number; src: string } | null>(null);

  const send = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
    setBusy(true);
    try {
      onChange(await uploadImage(file, "banners"));
    } catch (e) {
      toast.error(`Falha no envio: ${errorMessage(e)}`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  // Compara a imagem enviada com o tamanho ideal.
  const current = size && size.src === value ? size : null;
  const ratioOff = !!current && Math.abs(current.w / current.h - width / height) / (width / height) > 0.08;
  const lowRes = !!current && current.w < width * 0.75;
  const warn = ratioOff || lowRes;
  const warnText = [ratioOff && "proporção diferente da ideal: as bordas serão cortadas", lowRes && "resolução baixa: pode ficar borrada"]
    .filter(Boolean)
    .join("; ");

  const pick = () => input.current?.click();

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <p className="truncate text-sm font-medium">{label}</p>

      <div
        style={{ aspectRatio: `${width} / ${height}` }}
        className={cn(
          "relative w-full overflow-hidden rounded-lg border",
          value ? "border-border bg-ebano" : "border-dashed border-input",
          dragging && "ring-2 ring-dourado",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void send(e.dataTransfer.files[0]);
        }}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={`Prévia: ${label}`}
              className="h-full w-full object-cover"
              onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight, src: value })}
            />
            <div className="absolute right-1.5 top-1.5 flex gap-1">
              <button
                type="button"
                onClick={pick}
                disabled={busy}
                title="Trocar imagem"
                aria-label={`Trocar imagem: ${label}`}
                className="flex size-7 items-center justify-center rounded-md bg-ebano/70 text-marfim backdrop-blur hover:bg-ebano"
              >
                <RefreshCw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                disabled={busy}
                title="Remover imagem"
                aria-label={`Remover imagem: ${label}`}
                className="flex size-7 items-center justify-center rounded-md bg-ebano/70 text-marfim backdrop-blur hover:bg-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
            {busy && (
              <div className="absolute inset-0 flex items-center justify-center bg-ebano/60 text-marfim">
                <Loader2 className="size-5 animate-spin" />
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={pick}
            disabled={busy}
            className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-2 text-center text-xs text-muted-foreground transition-colors hover:bg-rose-nevoa"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {busy ? "Enviando..." : "Enviar imagem"}
          </button>
        )}
      </div>

      {warn && current ? (
        <p className="flex items-center gap-1 text-xs tabular-nums text-amber-700" title={`Ideal ${width} × ${height} px. Esta tem ${current.w} × ${current.h} px: ${warnText}.`}>
          <TriangleAlert className="size-3.5 shrink-0" />
          <span className="truncate">{current.w} × {current.h} px</span>
        </p>
      ) : (
        <p className="text-xs tabular-nums text-muted-foreground">{width} × {height} px</p>
      )}

      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => send(e.target.files?.[0])} />
    </div>
  );
}

