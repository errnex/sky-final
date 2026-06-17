import type { Address, Hash } from "viem";

export type AssetType = "native" | "erc20";
export type TransactionStatus = "idle" | "preparing" | "preview" | "pending" | "confirmed" | "failed";

export type TransferIntent = {
  assetType: AssetType;
  recipient: Address | "";
  amount: string;
  tokenAddress?: Address | "";
  note?: string;
};

export type GasEstimate = {
  gas: bigint;
  gasPrice: bigint;
  estimatedFee: bigint;
  formattedFee: string;
};

export type TransactionWarning = {
  code: string;
  message: string;
  severity: "info" | "warning" | "danger";
};

export type TransactionPreview = {
  from: Address;
  to: Address;
  asset: "PROS" | string;
  amount: string;
  tokenAddress?: Address;
  network: string;
  gas?: GasEstimate;
  estimatedTotalCost: string;
  warnings: TransactionWarning[];
  canSubmit: boolean;
};

export type LocalActionHistoryItem = {
  id: string;
  hash: Hash;
  actionType: string;
  from: Address;
  to?: Address;
  value?: string;
  status: "pending" | "confirmed" | "failed";
  gasUsed?: string;
  createdAt: number;
  confirmedAt?: number;
  explorerUrl: string;
};

export type TxStatusResult = {
  hash: Hash;
  status: "pending" | "confirmed" | "failed" | "not_found";
  blockNumber?: string;
  contractAddress?: Address;
  gasUsed?: string;
  effectiveGasPrice?: string;
  explorerUrl: string;
  error?: string;
};
