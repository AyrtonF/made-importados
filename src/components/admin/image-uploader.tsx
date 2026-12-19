"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, uploadImage } from "@/lib/admin/client";

export function ImageUploader({
  value,
  onChange,
  folder,
  max = 6,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: "produtos" | "banners";
  max?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const room = max - value.length;
      const urls: string[] = [];
      for (const f of Array.from(files).slice(0, room)) urls.push(await uploadImage(f, folder));
      onChange([...value, ...urls]);
    } catch (e) {
      toast.error(`Falha no envio: ${errorMessage(e)}`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const move = (i: number, d: -1 | 1) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-rose-nevoa">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-marrom px-1.5 py-0.5 text-[10px] text-marfim">Capa</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1 text-white disabled:opacity-30" aria-label="Mover para a esquerda"><ArrowLeft className="size-3.5" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded p-1 text-white" aria-label="Remover foto"><X className="size-3.5" /></button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="rounded p-1 text-white disabled:opacity-30" aria-label="Mover para a direita"><ArrowRight className="size-3.5" /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input text-xs text-muted-foreground hover:bg-rose-nevoa"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {busy ? "Enviando" : "Adicionar"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
      <p className="mt-2 text-xs text-muted-foreground">A primeira foto é a capa. Ideal: 1200 × 1500 px (4:5), fundo neutro. As fotos são convertidas para WebP.</p>
    </div>
  );
}
