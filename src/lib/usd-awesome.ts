export interface UsdQuote {
  rate: number;
  source: "awesomeapi" | "bcb-ptax";
  at: string;
}

/**
 * Cotação comercial da AwesomeAPI. Roda no navegador do painel e no servidor:
 * a cota gratuita é por IP e, na Cloudflare, o IP é dividido com outros sites
 * (responde 429). Pelo navegador da administradora ela funciona.
 */
export async function fetchAwesome(apiKey?: string): Promise<UsdQuote> {
  const res = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL", {
    headers: apiKey ? { "x-api-key": apiKey } : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`AwesomeAPI ${res.status}`);
  const json = await res.json();
  const q = json?.USDBRL;
  const rate = Number(q?.bid);
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("AwesomeAPI sem cotação");
  return { rate, source: "awesomeapi", at: new Date(Number(q.timestamp) * 1000 || Date.now()).toISOString() };
}
