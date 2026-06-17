import type { Address } from "viem";

export type WalletSession = {
  address: Address;
  chainId: number;
  messageHash: string;
  signedAt: number;
};

export type WalletAuthState = {
  session?: WalletSession;
  setSession: (session: WalletSession) => void;
  clearSession: () => void;
};
