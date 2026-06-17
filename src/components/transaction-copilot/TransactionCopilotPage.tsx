"use client";

import { useState } from "react";
import { parseEther } from "viem";
import type { Address, Hash } from "viem";
import { useAccount } from "wagmi";
import {
  ErrorState,
  GasEstimateCard,
  PageHeader,
  RealTimeBadge,
  Button,
  SoftCard,
  TransactionPreviewCard,
  TransactionStatusCard,
  WarningBox,
  WriteActionBadge
} from "@/components/shared";
import type { TransferIntent, TransactionPreview } from "@/types/transaction";
import { getErc20Metadata } from "@/services/blockchain/balance.service";
import { buildTransferPreview, parseNaturalTransferCommand } from "@/services/pharos/transaction-copilot.service";
import { parseTokenAmount } from "@/utils/format";
import { normalizeAddress } from "@/utils/validation";
import { useTransactionStatus } from "@/hooks/useTransactionStatus";
import { useWriteTransaction } from "@/hooks/useWriteTransaction";
import { BalanceCheckCard } from "./BalanceCheckCard";
import { ConfirmTransactionButton } from "./ConfirmTransactionButton";
import { NaturalCommandInput } from "./NaturalCommandInput";
import { TransferForm } from "./TransferForm";

const defaultIntent: TransferIntent = {
  assetType: "native",
  recipient: "",
  amount: "",
  tokenAddress: "",
  note: ""
};

export function TransactionCopilotPage() {
  const { address } = useAccount();
  const [command, setCommand] = useState("");
  const [intent, setIntent] = useState<TransferIntent>(defaultIntent);
  const [preview, setPreview] = useState<TransactionPreview>();
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState<string>();
  const [hash, setHash] = useState<Hash>();
  const { status } = useTransactionStatus(hash);
  const { sendNative, sendErc20, isWriting, error: writeError } = useWriteTransaction();

  function parseCommand() {
    setIntent((current) => ({
      ...current,
      ...parseNaturalTransferCommand(command)
    }));
  }

  async function preparePreview() {
    if (!address) return;
    setIsPreparing(true);
    setError(undefined);
    try {
      const result = await buildTransferPreview({ from: address, intent });
      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed.");
    } finally {
      setIsPreparing(false);
    }
  }

  async function confirmTransaction() {
    if (!preview || !address) return;
    const to = normalizeAddress(intent.recipient);
    if (!to) return;
    if (intent.assetType === "native") {
      const txHash = await sendNative(to, parseEther(intent.amount), `${intent.amount} PROS`);
      setHash(txHash);
      return;
    }

    const tokenAddress = normalizeAddress(intent.tokenAddress ?? "");
    if (!tokenAddress) return;
    const metadata = await getErc20Metadata(tokenAddress);
    const value = parseTokenAmount(intent.amount, metadata.decimals ?? 18);
    const txHash = await sendErc20(tokenAddress as Address, to as Address, value, `${intent.amount} ${metadata.symbol ?? "ERC20"}`);
    setHash(txHash);
  }

  return (
    <div>
      <PageHeader
        title="Transaction Copilot"
        description="Prepare real Pharos transfers safely. The app validates inputs, checks balance, estimates gas, shows a preview, then opens the connected wallet only after you confirm."
        right={
          <div className="flex gap-2">
            <RealTimeBadge />
            <WriteActionBadge />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <SoftCard>
            <NaturalCommandInput value={command} onChange={setCommand} onParse={parseCommand} />
          </SoftCard>
          <SoftCard>
            <TransferForm intent={intent} onChange={setIntent} />
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={preparePreview}
                disabled={isPreparing}
              >
                {isPreparing ? "Preparing..." : "Validate and estimate gas"}
              </Button>
            </div>
          </SoftCard>
          <WarningBox>Always verify transaction details before confirming in your wallet.</WarningBox>
          {error ? <ErrorState message={error} /> : null}
          {writeError ? <ErrorState title="Wallet action failed" message={writeError} /> : null}
        </div>

        <div className="space-y-6">
          <BalanceCheckCard address={address} />
          <GasEstimateCard estimate={preview?.gas} />
          <TransactionPreviewCard preview={preview} />
          {preview ? (
            <ConfirmTransactionButton canSubmit={preview.canSubmit} isWriting={isWriting} onConfirm={confirmTransaction} />
          ) : null}
          <TransactionStatusCard status={status} />
        </div>
      </div>
    </div>
  );
}
