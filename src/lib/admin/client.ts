"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { revalidateStorefront } from "@/app/actions/admin";
import { getBrowserClient } from "@/lib/supabase/browser";
import { compressImage } from "@/lib/image";

export const sb = () => getBrowserClient();

/** Carrega dados com estado de loading/erro e função de recarregar. */
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });
  const key = JSON.stringify(deps);

  useEffect(() => {
    let alive = true;
    loaderRef.current()
      .then((d) => {
        if (!alive) return;
        setData(d);
        setError(null);
      })
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [key, version]);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((v) => v + 1);
  }, []);
  return { data, setData, loading, error, reload };
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return "Algo deu errado";
}

/** Depois de salvar: regera a vitrine e avisa. */
export async function publish(successMsg = "Salvo") {
  const res = await revalidateStorefront();
  if (res.ok) toast.success(`${successMsg}. A vitrine já mostra a mudança.`);
  else toast.warning(`${successMsg}, mas a vitrine pode levar até 5 min para atualizar.`);
}

export async function uploadImage(file: File, folder: "produtos" | "banners"): Promise<string> {
  const blob = await compressImage(file, folder === "banners" ? 2000 : 1600);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await sb().storage.from("media").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) throw error;
  return sb().storage.from("media").getPublicUrl(path).data.publicUrl;
}

/** Remove do Storage uma imagem que saiu do cadastro (ignora URLs externas). */
export async function deleteImage(url: string) {
  const marker = "/storage/v1/object/public/media/";
  const i = url.indexOf(marker);
  if (i < 0) return;
  await sb().storage.from("media").remove([url.slice(i + marker.length)]);
}
