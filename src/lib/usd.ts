import "server-only";

import { fetchAwesome, type UsdQuote } from "./usd-awesome";

/**
 * PTAX de venda do Banco Central pelo Frankfurter (gratuito, sem chave).
 * É a reserva que funciona na Cloudflare, que o site do BC bloqueia (403).
 */
async function fromFrankfurter(): Promise<UsdQuote> {
  const res = await fetch("https://api.frankfurter.dev/v2/providers/bcb/rate/usd/brl", {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Frankfurter ${res.status}`);
  const json = await res.json();
  const rate = Number(json?.rate);
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("Frankfurter sem cotação");
  return { rate, source: "bcb-ptax", at: new Date(json.date).toISOString() };
}

/** PTAX direto do Banco Central (última reserva; funciona fora da Cloudflare). Volta até 7 dias para pular fim de semana/feriado. */
async function fromPtax(): Promise<UsdQuote> {
  for (let back = 0; back < 7; back++) {
    const d = new Date(Date.now() - back * 86_400_000);
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const url =
      "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)" +
      `?@dataCotacao='${mm}-${dd}-${d.getUTCFullYear()}'&$format=json`;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) continue;
    const json = await res.json();
    const v = json?.value?.[0];
    if (v?.cotacaoVenda) {
      return { rate: Number(v.cotacaoVenda), source: "bcb-ptax", at: new Date(v.dataHoraCotacao).toISOString() };
    }
  }
  throw new Error("PTAX indisponível");
}

export async function fetchUsdRate(): Promise<UsdQuote> {
  const errors: string[] = [];
  for (const source of [() => fetchAwesome(process.env.AWESOMEAPI_KEY), fromFrankfurter, fromPtax]) {
    try {
      return await source();
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  console.error("Cotação do dólar:", errors.join(" | "));
  throw new Error("Não foi possível buscar a cotação agora. Tente de novo em alguns minutos.");
}
