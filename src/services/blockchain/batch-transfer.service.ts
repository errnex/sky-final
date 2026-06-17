import type { Address } from "viem";
import { estimateErc20Transfer, estimateNativeTransfer } from "./transaction.service";

export async function estimateBatchNativeTransfer(input: {
  from: Address;
  recipients: { address: Address; amountWei: bigint }[];
}) {
  const estimates = await Promise.all(
    input.recipients.map((recipient) =>
      estimateNativeTransfer({
        from: input.from,
        to: recipient.address,
        value: recipient.amountWei
      })
    )
  );

  return estimates.reduce(
    (total, item) => ({
      gas: total.gas + item.gas,
      gasPrice: item.gasPrice,
      estimatedFee: total.estimatedFee + item.estimatedFee,
      formattedFee: ""
    }),
    { gas: 0n, gasPrice: 0n, estimatedFee: 0n, formattedFee: "" }
  );
}

export async function estimateBatchErc20Transfer(input: {
  from: Address;
  tokenAddress: Address;
  recipients: { address: Address; amountWei: bigint }[];
}) {
  const estimates = await Promise.all(
    input.recipients.map((recipient) =>
      estimateErc20Transfer({
        from: input.from,
        tokenAddress: input.tokenAddress,
        to: recipient.address,
        value: recipient.amountWei
      })
    )
  );

  return estimates.reduce(
    (total, item) => ({
      gas: total.gas + item.gas,
      gasPrice: item.gasPrice,
      estimatedFee: total.estimatedFee + item.estimatedFee,
      formattedFee: ""
    }),
    { gas: 0n, gasPrice: 0n, estimatedFee: 0n, formattedFee: "" }
  );
}
