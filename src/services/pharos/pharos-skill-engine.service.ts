import type { Address, Hash, Hex } from "viem";
import type { BatchPaymentConfig } from "@/types/batch-payment";
import type { TokenLaunchConfig } from "@/types/token-launch";
import type { TransferIntent } from "@/types/transaction";
import { getNativeBalance } from "../blockchain/balance.service";
import { readContractFunction } from "../blockchain/contract.service";
import { estimateDeployment, getTransactionStatus } from "../blockchain/transaction.service";
import { buildBatchPreview } from "./batch-payment.service";
import { buildTransferPreview } from "./transaction-copilot.service";
import { generateERC20Source } from "../contracts/erc20-generator.service";
import { generateContractScripts } from "./script-generator.service";

export const pharosSkillEngine = {
  checkBalance: (address: Address) => getNativeBalance(address),
  checkTransactionStatus: (hash: Hash) => getTransactionStatus(hash),
  readContract: readContractFunction,
  sendTransactionPreview: (input: { from: Address; intent: TransferIntent }) => buildTransferPreview(input),
  estimateGas: estimateDeployment,
  deployContractPreview: (input: { from: Address; bytecode: Hex }) => estimateDeployment(input),
  verifyContract: async () => ({
    verified: false,
    error: "Verification requires a configured explorer or Sourcify backend. No fake verification result is returned."
  }),
  quickDeployERC20: (config: TokenLaunchConfig) => generateERC20Source(config),
  batchTransferPreview: (input: { from: Address; config: BatchPaymentConfig }) => buildBatchPreview(input),
  walletAssetAggregation: async (address: Address) => ({
    nativeBalance: await getNativeBalance(address),
    tokens: []
  }),
  generateContractScript: generateContractScripts
};
