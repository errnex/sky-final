export type PharosMarketData = {
  symbol: string;
  priceUsd: number | null;
  marketCapUsd: number | null;
  change24hPct: number | null;
  source: string;
  updatedAt: string;
  isConfigured: boolean;
};
