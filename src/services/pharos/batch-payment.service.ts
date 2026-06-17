import type { Address } from "viem";
import { formatEther } from "viem";
import type {
  BatchPaymentConfig,
  BatchPreview,
  BatchRecipient,
  BatchValidationResult,
  ValidBatchRecipient
} from "@/types/batch-payment";
import { parseTokenAmount } from "@/utils/format";
import { formatBigInt } from "@/utils/format";
import { isPositiveAmount, normalizeAddress } from "@/utils/validation";
import { getErc20Balance, getNativeBalance } from "../blockchain/balance.service";
import { estimateBatchErc20Transfer, estimateBatchNativeTransfer } from "../blockchain/batch-transfer.service";
import { getErrorMessage } from "../blockchain/transaction.service";

export function validateBatchRecipients(config: BatchPaymentConfig): BatchValidationResult {
  const validRecipients: ValidBatchRecipient[] = [];
  const invalidRecipients: BatchRecipient[] = [];
  const duplicateRecipients: BatchRecipient[] = [];
  const seen = new Set<string>();
  const decimals = config.assetType === "native" ? 18 : config.tokenDecimals ?? 18;

  for (const recipient of config.recipients) {
    const address = normalizeAddress(recipient.address);
    if (!address || !isPositiveAmount(recipient.amount)) {
      invalidRecipients.push(recipient);
      continue;
    }
    const key = address.toLowerCase();
    if (seen.has(key)) {
      duplicateRecipients.push(recipient);
      continue;
    }
    seen.add(key);
    validRecipients.push({
      ...recipient,
      address,
      amountWei: parseTokenAmount(recipient.amount, decimals)
    });
  }

  const totalAmountWei = validRecipients.reduce((total, recipient) => total + recipient.amountWei, 0n);

  return {
    validRecipients,
    invalidRecipients,
    duplicateRecipients,
    totalAmount: decimals === 18 ? formatEther(totalAmountWei) : totalAmountWei.toString(),
    totalAmountWei,
    warnings: [
      "Batch execution uses real wallet confirmations. Review every recipient before confirming.",
      "For this client-side MVP, each recipient is sent as a separate wallet-approved transaction."
    ]
  };
}

export async function buildBatchPreview(input: {
  from: Address;
  config: BatchPaymentConfig;
}): Promise<BatchPreview> {
  const validation = validateBatchRecipients(input.config);
  const warnings = [...validation.warnings];
  let gas;
  let canSubmit =
    (input.config.assetType === "native" || Boolean(input.config.tokenAddress)) &&
    validation.validRecipients.length > 0 &&
    validation.invalidRecipients.length === 0 &&
    validation.duplicateRecipients.length === 0;

  if (canSubmit) {
    if (input.config.assetType === "native") {
      const balance = await getNativeBalance(input.from);
      if (balance < validation.totalAmountWei) {
        warnings.push(
          `Insufficient PROS balance. Required at least ${formatBigInt(validation.totalAmountWei)} PROS before gas, available ${formatBigInt(balance)} PROS.`
        );
        canSubmit = false;
      } else {
        try {
          gas = await estimateBatchNativeTransfer({
            from: input.from,
            recipients: validation.validRecipients
          });
          gas.formattedFee = formatEther(gas.estimatedFee);

          if (balance < validation.totalAmountWei + gas.estimatedFee) {
            warnings.push(
              `Insufficient PROS balance for transfer plus gas. Required ${formatBigInt(
                validation.totalAmountWei + gas.estimatedFee
              )} PROS, available ${formatBigInt(balance)} PROS.`
            );
            canSubmit = false;
          }
        } catch (error) {
          warnings.push(getErrorMessage(error));
          canSubmit = false;
        }
      }
    } else if (input.config.tokenAddress) {
      const [tokenBalance, nativeBalance] = await Promise.all([
        getErc20Balance(input.from, input.config.tokenAddress as Address),
        getNativeBalance(input.from)
      ]);

      if (tokenBalance < validation.totalAmountWei) {
        warnings.push("Insufficient ERC20 token balance for this batch amount.");
        canSubmit = false;
      }

      if (nativeBalance === 0n) {
        warnings.push("Insufficient PROS for gas. Your wallet has 0 PROS.");
        canSubmit = false;
      }

      if (canSubmit) {
        try {
          gas = await estimateBatchErc20Transfer({
            from: input.from,
            tokenAddress: input.config.tokenAddress as Address,
            recipients: validation.validRecipients
          });
          gas.formattedFee = formatEther(gas.estimatedFee);
        } catch (error) {
          warnings.push(getErrorMessage(error));
          canSubmit = false;
        }
      }
    }
  }

  return {
    ...validation,
    warnings,
    totalRecipients: input.config.recipients.length,
    gas,
    canSubmit
  };
}
