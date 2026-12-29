"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { errorMessage, uploadImage } from "@/lib/admin/client";
import { cn } from "@/lib/utils";

/** Cartão de envio de uma imagem do banner; quem mostra a imagem é a prévia (BannerPreview). */
export function BannerImageField({
  label,
  width,
  height,
  value,
  onChange,
  reuse,
}: {
  label: string;
  width: number;
  height: number;
  value: string | null;
  onChange: (url: string | null) => void;
  /** Só o outro aparelho tem imagem: escolhe se ela vale aqui também. */
  reuse?: { label: string; checked: boolean; onChange: (v: boolean) => void };
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number; src: string } | null>(null);

  const send = async (file: File | undefined) => {
    if (!file || busy) return;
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
  const warnText = [ratioOff && "proporção diferente da ideal: as bordas serão cortadas", lowRes && "resolução baixa: pode ficar borrada"]
    .filter(Boolean)
    .join("; ");

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white px-4 py-3",
        value ? "border-border" : "border-dashed border-dourado",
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
      <div className="min-w-0">
        <p className="text-sm font-medium">
          {label}
          {!value && reuse && <span className="ml-2 text-xs font-normal tabular-nums text-muted-foreground">ideal {width} × {height} px</span>}
        </p>
        {!value && reuse ? (
          <label className="mt-1 flex items-center gap-2 text-xs">
            <Switch checked={reuse.checked} onCheckedChange={reuse.onChange} /> {reuse.label}
          </label>
        ) : current && warnText ? (
          <p className="flex items-center gap-1 text-xs tabular-nums text-amber-700" title={`Ideal ${width} × ${height} px. Esta tem ${current.w} × ${current.h} px: ${warnText}.`}>
            <TriangleAlert className="size-3.5 shrink-0" /> {current.w} × {current.h} px (ideal {width} × {height})
          </p>
        ) : (
          <p className="text-xs tabular-nums text-muted-foreground">{value ? "" : "Ideal "}{width} × {height} px</p>
        )}
      </div>

      <div className="flex gap-2">
        <Button type="button" variant={value ? "outline" : "default"} disabled={busy} onClick={() => input.current?.click()} aria-label={`${value ? "Trocar" : "Enviar"} imagem: ${label}`}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : value ? <RefreshCw className="size-4" /> : <ImagePlus className="size-4" />}
          {busy ? "Enviando..." : value ? "Trocar" : "Enviar imagem"}
        </Button>
        {value && (
          <Button type="button" variant="outline" size="icon" className="text-destructive" disabled={busy} onClick={() => onChange(null)} title="Remover imagem" aria-label={`Remover imagem: ${label}`}>
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>

      {value && (
        // Só para ler o tamanho real da imagem; quem a mostra é a prévia.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" hidden onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight, src: value })} />
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => send(e.target.files?.[0])} />
    </div>
  );
}
