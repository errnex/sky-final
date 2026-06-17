import { BaseError, type Address, type Hash, type Hex } from "viem";
import { erc20Abi } from "@/config/abis";
import { getExplorerTxUrl } from "@/config/chains";
import type { GasEstimate, TxStatusResult } from "@/types/transaction";
import { formatBigInt } from "@/utils/format";
import { pharosPublicClient } from "./client";

export function getErrorMessage(error: unknown) {
  if (error instanceof BaseError) {
    const message = error.shortMessage || error.message;
    return humanizeRpcError(message);
  }
  return error instanceof Error ? humanizeRpcError(error.message) : "Unknown error";
}

export function humanizeRpcError(message: string) {
  const lower = message.toLowerCase();

  if (
    lower.includes("insufficient funds") ||
    lower.includes("not have enough funds") ||
    lower.includes("exceeds balance")
  ) {
    return "Insufficient wallet balance for the amount plus estimated gas.";
  }

  if (lower.includes("execution reverted")) {
    return "The RPC reverted this request. Check the contract, amount, balance, and function parameters.";
  }

  if (lower.includes("request failed")) {
    return "RPC request failed. Check the Pharos RPC connection and retry.";
  }

  return message;
}

export async function buildGasEstimate(gas: bigint): Promise<GasEstimate> {
  const gasPrice = await pharosPublicClient.getGasPrice();
  const estimatedFee = gas * gasPrice;

  return {
    gas,
    gasPrice,
    estimatedFee,
    formattedFee: formatBigInt(estimatedFee)
  };
}

export async function estimateNativeTransfer(input: { from: Address; to: Address; value: bigint }) {
  const gas = await pharosPublicClient.estimateGas({
    account: input.from,
    to: input.to,
    value: input.value
  });

  return buildGasEstimate(gas);
}

export async function estimateErc20Transfer(input: {
  from: Address;
  tokenAddress: Address;
  to: Address;
  value: bigint;
}) {
  const gas = await pharosPublicClient.estimateContractGas({
    account: input.from,
    address: input.tokenAddress,
    abi: erc20Abi,
    functionName: "transfer",
    args: [input.to, input.value]
  });

  return buildGasEstimate(gas);
}

export async function estimateDeployment(input: { from: Address; bytecode: Hex }) {
  const gas = await pharosPublicClient.estimateGas({
    account: input.from,
    data: input.bytecode
  });

  return buildGasEstimate(gas);
}

export async function getTransactionStatus(hash: Hash): Promise<TxStatusResult> {
  try {
    const receipt = await pharosPublicClient.getTransactionReceipt({ hash });
    return {
      hash,
      status: receipt.status === "success" ? "confirmed" : "failed",
      blockNumber: receipt.blockNumber.toString(),
      contractAddress: receipt.contractAddress ?? undefined,
      gasUsed: receipt.gasUsed.toString(),
      effectiveGasPrice: receipt.effectiveGasPrice?.toString(),
      explorerUrl: getExplorerTxUrl(hash)
    };
  } catch {
    try {
      await pharosPublicClient.getTransaction({ hash });
      return {
        hash,
        status: "pending",
        explorerUrl: getExplorerTxUrl(hash)
      };
    } catch (error) {
      return {
        hash,
        status: "not_found",
        explorerUrl: getExplorerTxUrl(hash),
        error: getErrorMessage(error)
      };
    }
  }
}
