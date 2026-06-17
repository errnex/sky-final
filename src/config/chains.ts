import { defineChain } from "viem";

export const PHAROS_CHAIN_ID = Number(process.env.NEXT_PUBLIC_PHAROS_CHAIN_ID ?? 1672);
export const PHAROS_RPC_URL = process.env.NEXT_PUBLIC_PHAROS_RPC_URL ?? "https://rpc.pharos.xyz/";
export const PHAROS_EXPLORER_URL =
  process.env.NEXT_PUBLIC_PHAROS_EXPLORER_URL ?? "https://www.pharosscan.xyz/";

export const pharosPacific = defineChain({
  id: PHAROS_CHAIN_ID,
  name: "Pharos Pacific Mainnet",
  nativeCurrency: {
    decimals: 18,
    name: "PROS",
    symbol: "PROS"
  },
  rpcUrls: {
    default: {
      http: [PHAROS_RPC_URL]
    },
    public: {
      http: [PHAROS_RPC_URL]
    }
  },
  blockExplorers: {
    default: {
      name: "PharosScan",
      url: PHAROS_EXPLORER_URL
    }
  }
});

export function getExplorerAddressUrl(address: string) {
  return `${PHAROS_EXPLORER_URL.replace(/\/$/, "")}/address/${address}`;
}

export function getExplorerTxUrl(hash: string) {
  return `${PHAROS_EXPLORER_URL.replace(/\/$/, "")}/tx/${hash}`;
}
