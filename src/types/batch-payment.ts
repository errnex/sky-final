import type { Address, Hash } from "viem";
import type { AssetType, GasEstimate } from "./transaction";

export type BatchRecipient = {
  id: string;
  address: string;
  amount: string;
  label?: string;
};

export type ValidBatchRecipient = {
  id: string;
  address: Address;
  amount: string;
  amountWei: bigint;
  label?: string;
};

export type BatchPaymentConfig = {
  assetType: AssetType;
  tokenAddress?: Address | "";
  tokenSymbol?: string;
  tokenDecimals?: number;
  recipients: BatchRecipient[];
};

export type BatchValidationResult = {
  validRecipients: ValidBatchRecipient[];
  invalidRecipients: BatchRecipient[];
  duplicateRecipients: BatchRecipient[];
  totalAmount: string;
  totalAmountWei: bigint;
  warnings: string[];
};

export type BatchPreview = BatchValidationResult & {
  totalRecipients: number;
  gas?: GasEstimate;
  canSubmit: boolean;
};

export type BatchExecutionItem = {
  recipient: Address;
  amount: string;
  hash?: Hash;
  status: "pending" | "confirmed" | "failed" | "skipped";
  error?: string;
};
