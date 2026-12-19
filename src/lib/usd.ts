import "server-only";

export interface UsdQuote {
  rate: number;
  source: "awesomeapi" | "bcb-ptax";
  at: string;
}

async function fromAwesome(): Promise<UsdQuote> {
  const headers: Record<string, string> = {};
  if (process.env.AWESOMEAPI_KEY) headers["x-api-key"] = process.env.AWESOMEAPI_KEY;
  const res = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL", { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`AwesomeAPI ${res.status}`);
  const json = await res.json();
  const q = json?.USDBRL;
  const rate = Number(q?.bid);
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("AwesomeAPI sem cotação");
  return { rate, source: "awesomeapi", at: new Date(Number(q.timestamp) * 1000 || Date.now()).toISOString() };
}

/** PTAX do Banco Central (reserva). Volta até 7 dias para pular fim de semana/feriado. */
async function fromPtax(): Promise<UsdQuote> {
  for (let back = 0; back < 7; back++) {
    const d = new Date(Date.now() - back * 86_400_000);
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const url =
      "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)" +
      `?@dataCotacao='${mm}-${dd}-${d.getUTCFullYear()}'&$format=json`;
    const res = await fetch(url, { cache: "no-store" });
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
  try {
    return await fromAwesome();
  } catch {
    return await fromPtax();
  }
}
