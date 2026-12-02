/**
 * Financial market data — real public APIs, source-attributed, no advice.
 * - FX: Frankfurter (ECB reference rates, free, no key)
 * - Crypto: CoinGecko (free tier)
 * - Gold: derived from XAU/USD via CoinGecko + FX conversion
 * - Stocks/indices: user-configurable (Alpha Vantage / Finnhub key optional)
 * All timestamps + delay flags surfaced in UI. Not investment advice.
 */
import type { MarketQuote } from "../types";

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function fetchFxRates(base = "USD"): Promise<Record<string, number>> {
  const j = (await fetchJson(`https://api.frankfurter.app/latest?from=${base}`)) as {
    rates?: Record<string, number>;
  };
  return j.rates ?? {};
}

export async function fetchCryptoQuotes(): Promise<MarketQuote[]> {
  const j = (await fetchJson(
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true"
  )) as Record<string, { usd: number; usd_24h_change: number }>;
  const now = Date.now();
  return [
    { symbol: "BTC", name: "Bitcoin", price: j.bitcoin?.usd ?? 0, currency: "USD", change24h: j.bitcoin?.usd_24h_change ?? 0, source: "CoinGecko", updatedAt: now, delayed: false },
    { symbol: "ETH", name: "Ethereum", price: j.ethereum?.usd ?? 0, currency: "USD", change24h: j.ethereum?.usd_24h_change ?? 0, source: "CoinGecko", updatedAt: now, delayed: false },
  ];
}

export async function fetchGoldQuote(localCurrency = "USD"): Promise<MarketQuote | null> {
  // Gold spot via CoinGecko (XAU) — free tier.
  try {
    const j = (await fetchJson(
      "https://api.coingecko.com/api/v3/simple/price?ids=gold&vs_currencies=usd&include_24hr_change=true"
    )) as Record<string, { usd: number; usd_24h_change: number }>;
    const g = j.gold;
    if (!g) return null;
    let price = g.usd;
    if (localCurrency !== "USD") {
      const fx = await fetchFxRates("USD");
      price = g.usd * (fx[localCurrency] ?? 1);
    }
    return {
      symbol: "XAU",
      name: "Gold (spot, per oz)",
      price,
      currency: localCurrency,
      change24h: g.usd_24h_change ?? 0,
      source: "CoinGecko (XAU/USD) + Frankfurter FX",
      updatedAt: Date.now(),
      delayed: false,
    };
  } catch {
    return null;
  }
}

export async function fetchMarketDashboard(localCurrency = "USD"): Promise<MarketQuote[]> {
  const quotes: MarketQuote[] = [];
  const now = Date.now();
  // FX majors
  try {
    const rates = await fetchFxRates("USD");
    const majors: [string, string][] = [["EUR", "Euro"], ["GBP", "British Pound"], ["JPY", "Japanese Yen"], ["CHF", "Swiss Franc"], ["CAD", "Canadian Dollar"], ["AUD", "Australian Dollar"], ["CNY", "Chinese Yuan"], ["INR", "Indian Rupee"], ["TRY", "Turkish Lira"], ["AED", "UAE Dirham"]];
    for (const [code, name] of majors) {
      if (rates[code] !== undefined) {
        quotes.push({ symbol: code, name, price: rates[code], currency: "USD", change24h: 0, source: "Frankfurter (ECB)", updatedAt: now, delayed: false });
      }
    }
  } catch {
    /* offline */
  }
  // Crypto
  try {
    quotes.push(...(await fetchCryptoQuotes()));
  } catch {
    /* offline */
  }
  // Gold
  const gold = await fetchGoldQuote(localCurrency).catch(() => null);
  if (gold) quotes.unshift(gold);
  return quotes;
}

export function convert(amount: number, from: string, to: string, rates: Record<string, number>): number {
  if (from === to) return amount;
  const fromRate = from === "USD" ? 1 : rates[from];
  const toRate = to === "USD" ? 1 : rates[to];
  if (!fromRate || !toRate) return NaN;
  return (amount / fromRate) * toRate;
}
