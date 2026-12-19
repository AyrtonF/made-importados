import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/public";
import { fetchUsdRate } from "@/lib/usd";

export const dynamic = "force-dynamic";

/**
 * Chamado 1x por dia pelo GitHub Actions (.github/workflows/dolar.yml).
 * Grava a cotação e, de quebra, mantém o Supabase gratuito ativo.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY ausente" }, { status: 500 });

  try {
    const q = await fetchUsdRate();
    const { error } = await supabase.from("usd_rates").insert({ rate: q.rate, source: q.source });
    if (error) throw error;
    // leitura simples para registrar atividade também em consulta
    await supabase.from("products").select("id", { count: "exact", head: true });
    return NextResponse.json({ ok: true, ...q });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "erro" }, { status: 502 });
  }
}
