"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import { fetchUsdRate } from "@/lib/usd";

/** Regera as páginas da vitrine depois de uma alteração no painel. */
export async function revalidateStorefront(): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro" };
  }
}

/** Busca a cotação agora e grava no histórico. */
export async function refreshUsdRate(): Promise<{ ok: true; rate: number; source: string; at: string } | { ok: false; error: string }> {
  try {
    const { supabase } = await requireAdmin();
    const q = await fetchUsdRate();
    const { error } = await supabase.from("usd_rates").insert({ rate: q.rate, source: q.source });
    if (error) throw error;
    return { ok: true, ...q };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não foi possível buscar a cotação" };
  }
}
