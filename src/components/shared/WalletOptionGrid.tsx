"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, Wallet } from "lucide-react";
import { useConnect } from "wagmi";
import { cn } from "@/utils/cn";

type WalletKey = "rabby" | "metamask" | "okx" | "trust" | "injected";

type WalletBrand = {
  id: WalletKey;
  name: string;
  description: string;
  mark: string;
  gradient: string;
};

const walletBrands: WalletBrand[] = [
  {
    id: "rabby",
    name: "Rabby Wallet",
    description: "Good for EVM power users",
    mark: "R",
    gradient: "from-sky-400 via-blue-500 to-cyan-500"
  },
  {
    id: "metamask",
    name: "MetaMask",
    description: "Popular browser extension",
    mark: "M",
    gradient: "from-orange-300 via-orange-500 to-amber-600"
  },
  {
    id: "okx",
    name: "OKX Wallet",
    description: "Exchange and Web3 wallet",
    mark: "OK",
    gradient: "from-slate-900 via-slate-700 to-slate-500"
  },
  {
    id: "trust",
    name: "Trust Wallet",
    description: "Mobile and extension wallet",
    mark: "T",
    gradient: "from-blue-500 via-indigo-500 to-sky-400"
  },
  {
    id: "injected",
    name: "Other injected wallet",
    description: "Any EIP-1193 wallet in this browser",
    mark: "W",
    gradient: "from-teal-400 via-emerald-500 to-lime-500"
  }
];

function getInjectedWalletFlags(): Record<WalletKey, boolean> {
  if (typeof window === "undefined") {
    return {
      rabby: false,
      metamask: false,
      okx: false,
      trust: false,
      injected: false
    };
  }

  const ethereum = (window as Window & { ethereum?: unknown }).ethereum as
    | {
        providers?: unknown[];
        isRabby?: boolean;
        isMetaMask?: boolean;
        isOkxWallet?: boolean;
        isOKExWallet?: boolean;
        isTrust?: boolean;
        isTrustWallet?: boolean;
      }
    | undefined;

  const providers = Array.isArray(ethereum?.providers) ? ethereum.providers : ethereum ? [ethereum] : [];

  function hasFlag(flag: string) {
    return providers.some((provider) => {
      if (!provider || typeof provider !== "object") return false;
      return Boolean((provider as Record<string, unknown>)[flag]);
    });
  }

  return {
    rabby: hasFlag("isRabby"),
    metamask: hasFlag("isMetaMask"),
    okx: hasFlag("isOkxWallet") || hasFlag("isOKExWallet"),
    trust: hasFlag("isTrust") || hasFlag("isTrustWallet"),
    injected: providers.length > 0
  };
}

function WalletMark({ brand }: { brand: WalletBrand }) {
  return (
    <svg aria-label={`${brand.name} logo`} className="h-12 w-12 shrink-0" role="img" viewBox="0 0 48 48">
      <rect fill="rgba(255,255,255,0.18)" height="44" rx="10" width="44" x="2" y="2" />
      <text
        fill="white"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={brand.mark.length > 1 ? "14" : "20"}
        fontWeight="800"
        textAnchor="middle"
        x="24"
        y="30"
      >
        {brand.mark}
      </text>
    </svg>
  );
}

export function WalletOptionGrid() {
  const { connectors, connect, error, isPending } = useConnect();
  const [detectedWallets, setDetectedWallets] = useState<Record<WalletKey, boolean>>({
    rabby: false,
    metamask: false,
    okx: false,
    trust: false,
    injected: false
  });

  useEffect(() => {
    setDetectedWallets(getInjectedWalletFlags());
  }, []);

  const injectedConnector = useMemo(
    () =>
      connectors.find((connector) => connector.id === "injected") ??
      connectors.find((connector) => connector.name.toLowerCase().includes("injected")) ??
      connectors[0],
    [connectors]
  );

  const walletConnectConnector = useMemo(
    () => connectors.find((connector) => connector.id.toLowerCase().includes("walletconnect")),
    [connectors]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {walletBrands.map((brand) => {
          const isDetected = detectedWallets[brand.id];
          return (
            <button
              className="group rounded-lg border border-pharos-line bg-white/95 p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!injectedConnector || isPending}
              key={brand.id}
              onClick={() => injectedConnector && connect({ connector: injectedConnector })}
              type="button"
            >
              <div className="flex items-start gap-3">
                <span className={cn("grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br shadow-soft", brand.gradient)}>
                  <WalletMark brand={brand} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-pharos-ink">{brand.name}</span>
                  <span className="mt-1 block text-xs leading-5 text-pharos-muted">{brand.description}</span>
                </span>
              </div>
              <span
                className={cn(
                  "mt-3 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-semibold",
                  isDetected ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-600"
                )}
              >
                {isDetected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Wallet className="h-3.5 w-3.5" />}
                {isDetected ? "Detected" : "Browser extension"}
              </span>
            </button>
          );
        })}
      </div>

      <button
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-dashed border-pharos-line bg-white/80 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={!walletConnectConnector || isPending}
        onClick={() => walletConnectConnector && connect({ connector: walletConnectConnector })}
        type="button"
      >
        <span>
          <span className="block font-semibold text-pharos-ink">WalletConnect</span>
          <span className="mt-1 block text-xs leading-5 text-pharos-muted">
            Use this if your mobile wallet supports QR pairing.
          </span>
        </span>
        <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          {walletConnectConnector ? "Available" : "Project ID needed"}
        </span>
      </button>

      {error ? (
        <div className="flex gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm leading-6 text-red-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error.message}</span>
        </div>
      ) : null}
    </div>
  );
}
