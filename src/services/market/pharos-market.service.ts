import type { PharosMarketData } from "@/types/market";

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : {};
}

function firstRecord(payload: unknown): JsonRecord {
  const root = asRecord(payload);
  const data = root.data;
  if (Array.isArray(data)) return asRecord(data[0]);
  if (data && typeof data === "object") return asRecord(data);
  const market = root.market;
  if (market && typeof market === "object") return asRecord(market);
  return root;
}

function readNumber(record: JsonRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const normalized = Number(value.replace(/[$,%\s,]/g, ""));
      if (Number.isFinite(normalized)) return normalized;
    }
  }
  return null;
}

function normalizeMarketPayload(payload: unknown, source: string): PharosMarketData {
  const record = firstRecord(payload);
  return {
    symbol: String(record.symbol ?? record.ticker ?? "PROS").toUpperCase(),
    priceUsd: readNumber(record, ["priceUsd", "price_usd", "price", "usd", "current_price"]),
    marketCapUsd: readNumber(record, ["marketCapUsd", "market_cap_usd", "marketCap", "market_cap", "fdv"]),
    change24hPct: readNumber(record, ["change24hPct", "priceChange24hPct", "change_24h", "usd_24h_change", "price_change_percentage_24h"]),
    source,
    updatedAt: new Date().toISOString(),
    isConfigured: true
  };
}

function authHeaders() {
  const apiKey = process.env.PHAROS_MARKET_API_KEY;
  if (!apiKey) return {};

  const headerName = process.env.PHAROS_MARKET_API_KEY_HEADER || "Authorization";
  const prefix = process.env.PHAROS_MARKET_API_KEY_PREFIX ?? "Bearer";
  return {
    [headerName]: prefix ? `${prefix} ${apiKey}` : apiKey
  };
}

async function fetchJson(url: string, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...headers
    },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(12_000)
  });

  if (!response.ok) {
    throw new Error(`Market API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

async function fetchCustomMarketApi() {
  const url = process.env.PHAROS_MARKET_API_URL;
  if (!url) return undefined;
  const payload = await fetchJson(url, authHeaders());
  return normalizeMarketPayload(payload, process.env.PHAROS_MARKET_API_SOURCE || "Custom market API");
}

async function fetchCoinGeckoMarketApi() {
  const id = process.env.PHAROS_MARKET_COINGECKO_ID;
  if (!id) return undefined;

  const url = new URL("https://api.coingecko.com/api/v3/simple/price");
  url.searchParams.set("ids", id);
  url.searchParams.set("vs_currencies", "usd");
  url.searchParams.set("include_market_cap", "true");
  url.searchParams.set("include_24hr_change", "true");

  const headers: Record<string, string> = {};
  if (process.env.COINGECKO_API_KEY) {
    headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;
  }

  const payload = await fetchJson(url.toString(), headers);
  const record = asRecord(asRecord(payload)[id]);
  return {
    symbol: "PROS",
    priceUsd: readNumber(record, ["usd"]),
    marketCapUsd: readNumber(record, ["usd_market_cap"]),
    change24hPct: readNumber(record, ["usd_24h_change"]),
    source: "CoinGecko",
    updatedAt: new Date().toISOString(),
    isConfigured: true
  } satisfies PharosMarketData;
}

export async function getPharosMarketData(): Promise<PharosMarketData> {
  const custom = await fetchCustomMarketApi();
  if (custom) return custom;

  const coinGecko = await fetchCoinGeckoMarketApi();
  if (coinGecko) return coinGecko;

  return {
    symbol: "PROS",
    priceUsd: null,
    marketCapUsd: null,
    change24hPct: null,
    source: "Set PHAROS_MARKET_API_URL or PHAROS_MARKET_COINGECKO_ID",
    updatedAt: new Date().toISOString(),
    isConfigured: false
  };
}
