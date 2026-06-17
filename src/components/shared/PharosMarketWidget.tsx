"use client";

import { useEffect, useState } from "react";
import { Activity, RefreshCcw, TrendingDown, TrendingUp } from "lucide-react";
import type { PharosMarketData } from "@/types/market";
import { cn } from "@/utils/cn";

function compactUsd(value: number | null) {
  if (value === null) return "Set API";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1 ? 4 : 8
  }).format(value);
}

function compactNumber(value: number | null) {
  if (value === null) return "Set API";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
}

function changeLabel(value: number | null) {
  if (value === null) return "Awaiting API";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function PharosMarketWidget() {
  const [market, setMarket] = useState<PharosMarketData>();
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);

  async function loadMarket() {
    setIsLoading(true);
    setError(undefined);
    try {
      const response = await fetch("/api/market/pharos", { cache: "no-store" });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);
      setMarket(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Market data unavailable.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMarket();
    const timer = window.setInterval(loadMarket, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const change = market?.change24hPct ?? null;
  const isPositive = change !== null && change >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="rounded-lg border border-white/80 bg-white/75 p-4 text-sm text-pharos-ink shadow-soft backdrop-blur dark:border-white/10 dark:bg-slate-950/60 dark:text-teal-50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-200 to-sky-200 text-teal-800">
              <Activity className="h-4 w-4" />
            </span>
            Pharos Market
          </div>
          <div className="mt-1 text-xs text-pharos-muted dark:text-teal-50/60">PROS real-time snapshot</div>
        </div>
        <button
          aria-label="Refresh Pharos market data"
          className="rounded-full border border-teal-100 bg-teal-50 p-1.5 text-teal-700 transition hover:bg-teal-100 dark:border-teal-300/20 dark:bg-teal-300/10 dark:text-teal-100"
          onClick={loadMarket}
          type="button"
        >
          <RefreshCcw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-pharos-muted dark:text-teal-50/60">Price</div>
          <div className="mt-1 font-semibold">{compactUsd(market?.priceUsd ?? null)}</div>
        </div>
        <div>
          <div className="text-xs text-pharos-muted dark:text-teal-50/60">Market cap</div>
          <div className="mt-1 font-semibold">{compactNumber(market?.marketCapUsd ?? null)}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-gradient-to-r from-teal-50 to-sky-50 px-3 py-2 dark:from-teal-300/10 dark:to-sky-300/10">
        <span className="text-xs text-pharos-muted dark:text-teal-50/60">24h change</span>
        <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", isPositive ? "text-emerald-700" : "text-rose-700")}>
          <TrendIcon className="h-3.5 w-3.5" />
          {changeLabel(change)}
        </span>
      </div>

      <div className="mt-3 text-[11px] leading-4 text-pharos-muted dark:text-teal-50/55">
        {error ?? market?.source ?? "Loading market data..."}
      </div>
    </div>
  );
}
