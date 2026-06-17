import type { Address } from "viem";
import { formatEther, parseEther } from "viem";
import { erc20Abi } from "@/config/abis";
import { pharosPacific } from "@/config/chains";
import type { TransferIntent, TransactionPreview, TransactionWarning } from "@/types/transaction";
import { formatBigInt, parseTokenAmount } from "@/utils/format";
import { isPositiveAmount, normalizeAddress } from "@/utils/validation";
import { pharosPublicClient } from "../blockchain/client";
import { getErc20Balance, getErc20Metadata, getNativeBalance } from "../blockchain/balance.service";
import { estimateErc20Transfer, estimateNativeTransfer, getErrorMessage } from "../blockchain/transaction.service";

export function parseNaturalTransferCommand(command: string): Partial<TransferIntent> {
  const text = command.trim();
  const address = text.match(/0x[a-fA-F0-9]{40}/)?.[0] ?? "";
  const amount = text.match(/(\d+(?:\.\d+)?)/)?.[1] ?? "";
  const tokenMatch = text.match(/\b(erc20|token)\b/i);

  return {
    assetType: tokenMatch ? "erc20" : "native",
    recipient: address as Address | "",
    amount
  };
}

export async function buildTransferPreview(input: {
  from: Address;
  intent: TransferIntent;
}): Promise<TransactionPreview> {
  const warnings: TransactionWarning[] = [];
  const to = normalizeAddress(input.intent.recipient);
  if (!to) {
    warnings.push({
      code: "invalid_recipient",
      message: "Recipient address is invalid. Use a 0x address with 40 hex characters.",
      severity: "danger"
    });
  }

  if (!isPositiveAmount(input.intent.amount)) {
    warnings.push({
      code: "invalid_amount",
      message: "Amount must be greater than zero.",
      severity: "danger"
    });
  }

  if (input.intent.assetType === "erc20" && !normalizeAddress(input.intent.tokenAddress ?? "")) {
    warnings.push({
      code: "invalid_token",
      message: "ERC20 token contract address is invalid.",
      severity: "danger"
    });
  }

  if (warnings.some((warning) => warning.severity === "danger")) {
    return {
      from: input.from,
      to: (to ?? "0x0000000000000000000000000000000000000000") as Address,
      asset: input.intent.assetType === "native" ? "PROS" : "ERC20",
      amount: input.intent.amount,
      network: pharosPacific.name,
      estimatedTotalCost: "Unavailable until inputs are valid",
      warnings,
      canSubmit: false
    };
  }

  const amountWei =
    input.intent.assetType === "native"
      ? parseEther(input.intent.amount)
      : parseTokenAmount(input.intent.amount, (await getErc20Metadata(input.intent.tokenAddress as Address)).decimals ?? 18);

  try {
    if (input.intent.assetType === "native") {
      const balance = await getNativeBalance(input.from);

      if (balance < amountWei) {
        warnings.push({
          code: "insufficient_balance",
          message: `Insufficient PROS balance. Required at least ${formatBigInt(amountWei)} PROS before gas, available ${formatBigInt(balance)} PROS.`,
          severity: "danger"
        });

        return {
          from: input.from,
          to: to as Address,
          asset: "PROS",
          amount: input.intent.amount,
          network: pharosPacific.name,
          estimatedTotalCost: "Unavailable until balance is sufficient",
          warnings,
          canSubmit: false
        };
      }

      const gas = await estimateNativeTransfer({ from: input.from, to: to as Address, value: amountWei });
      const totalCost = amountWei + gas.estimatedFee;

      if (balance < totalCost) {
        warnings.push({
          code: "insufficient_balance",
          message: `Insufficient PROS balance. Required ${formatBigInt(totalCost)} PROS including gas, available ${formatBigInt(balance)} PROS.`,
          severity: "danger"
        });
      }

      return {
        from: input.from,
        to: to as Address,
        asset: "PROS",
        amount: input.intent.amount,
        network: pharosPacific.name,
        gas,
        estimatedTotalCost: `${formatBigInt(totalCost)} PROS`,
        warnings,
        canSubmit: warnings.every((warning) => warning.severity !== "danger")
      };
    }

    const tokenAddress = normalizeAddress(input.intent.tokenAddress ?? "") as Address;
    const tokenCode = await pharosPublicClient.getCode({ address: tokenAddress });
    if (!tokenCode || tokenCode === "0x") {
      warnings.push({
        code: "token_code_missing",
        message: "No contract code found at the token address.",
        severity: "danger"
      });

      return {
        from: input.from,
        to: to as Address,
        asset: "ERC20",
        amount: input.intent.amount,
        tokenAddress,
        network: pharosPacific.name,
        estimatedTotalCost: "Unavailable until token contract is valid",
        warnings,
        canSubmit: false
      };
    }

    const metadata = await getErc20Metadata(tokenAddress);
    const tokenBalance = await getErc20Balance(input.from, tokenAddress);
    const nativeBalance = await getNativeBalance(input.from);
    const tokenSymbol = metadata.symbol ?? "ERC20";

    if (tokenBalance < amountWei) {
      warnings.push({
        code: "insufficient_token_balance",
        message: `Insufficient ${tokenSymbol} balance. Required ${input.intent.amount} ${tokenSymbol}.`,
        severity: "danger"
      });
    }

    if (nativeBalance === 0n) {
      warnings.push({
        code: "insufficient_gas_balance",
        message: "Insufficient PROS for gas. Your wallet has 0 PROS.",
        severity: "danger"
      });
    }

    if (warnings.some((warning) => warning.severity === "danger")) {
      return {
        from: input.from,
        to: to as Address,
        asset: tokenSymbol,
        amount: input.intent.amount,
        tokenAddress,
        network: pharosPacific.name,
        estimatedTotalCost: "Unavailable until balances are sufficient",
        warnings,
        canSubmit: false
      };
    }

    const gas = await estimateErc20Transfer({
      from: input.from,
      tokenAddress,
      to: to as Address,
      value: amountWei
    });

    if (nativeBalance < gas.estimatedFee) {
      warnings.push({
        code: "insufficient_gas_balance",
        message: `Insufficient PROS for gas. Estimated fee ${gas.formattedFee} PROS, available ${formatEther(nativeBalance)} PROS.`,
        severity: "danger"
      });
    }

    return {
      from: input.from,
      to: to as Address,
      asset: tokenSymbol,
      amount: input.intent.amount,
      tokenAddress,
      network: pharosPacific.name,
      gas,
      estimatedTotalCost: `${input.intent.amount} ${tokenSymbol} plus ${gas.formattedFee} PROS gas`,
      warnings,
      canSubmit: warnings.every((warning) => warning.severity !== "danger")
    };
  } catch (error) {
    warnings.push({
      code: "preview_failed",
      message: getErrorMessage(error),
      severity: "danger"
    });
    return {
      from: input.from,
      to: to as Address,
      asset: input.intent.assetType === "native" ? "PROS" : "ERC20",
      amount: input.intent.amount,
      network: pharosPacific.name,
      estimatedTotalCost: "Unavailable",
      warnings,
      canSubmit: false
    };
  }
}
