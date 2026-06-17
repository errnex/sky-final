"use client";

import { useState } from "react";
import type { Address } from "viem";
import { useAccount } from "wagmi";
import {
  Button,
  ErrorState,
  PageHeader,
  SoftCard,
  WarningBox,
  WriteActionBadge
} from "@/components/shared";
import type { BatchExecutionItem, BatchPaymentConfig, BatchPreview } from "@/types/batch-payment";
import { buildBatchPreview } from "@/services/pharos/batch-payment.service";
import { parseRecipientsCsv } from "@/services/utils/csv-parser.service";
import { parseTokenAmount } from "@/utils/format";
import { normalizeAddress } from "@/utils/validation";
import { useWriteTransaction } from "@/hooks/useWriteTransaction";
import { BatchAssetSelector } from "./BatchAssetSelector";
import { BatchConfirmButton } from "./BatchConfirmButton";
import { BatchPreviewCard } from "./BatchPreviewCard";
import { BatchResultCard } from "./BatchResultCard";
import { BatchValidationResult } from "./BatchValidationResult";
import { CSVPasteBox } from "./CSVPasteBox";
import { CSVUploader } from "./CSVUploader";
import { RecipientTableInput } from "./RecipientTableInput";

const defaultConfig: BatchPaymentConfig = {
  assetType: "native",
  recipients: [{ id: "initial", address: "", amount: "", label: "" }],
  tokenDecimals: 18
};

export function BatchPaymentPage() {
  const { address } = useAccount();
  const [config, setConfig] = useState<BatchPaymentConfig>(defaultConfig);
  const [csv, setCsv] = useState("");
  const [preview, setPreview] = useState<BatchPreview>();
  const [results, setResults] = useState<BatchExecutionItem[]>([]);
  const [error, setError] = useState<string>();
  const [isPreparing, setIsPreparing] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const { sendNative, sendErc20 } = useWriteTransaction();

  function importCsvRows(value = csv) {
    const parsed = parseRecipientsCsv(value);
    setConfig((current) => ({ ...current, recipients: parsed.length ? parsed : current.recipients }));
  }

  async function prepare() {
    if (!address) {
      setError("Wallet is not connected.");
      return;
    }
    setIsPreparing(true);
    setError(undefined);
    setResults([]);
    try {
      const csvRecipients = csv.trim() ? parseRecipientsCsv(csv) : [];
      const recipients = csvRecipients.length ? csvRecipients : config.recipients;
      const normalizedConfig = {
        ...config,
        recipients,
        tokenAddress:
          config.assetType === "erc20"
            ? ((normalizeAddress(config.tokenAddress ?? "") ?? "") as BatchPaymentConfig["tokenAddress"])
            : ""
      } satisfies BatchPaymentConfig;
      if (csvRecipients.length) {
        setConfig((current) => ({ ...current, recipients: csvRecipients }));
      }
      const result = await buildBatchPreview({ from: address, config: normalizedConfig });
      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch preview failed.");
    } finally {
      setIsPreparing(false);
    }
  }

  async function execute() {
    if (!preview?.canSubmit) return;
    setIsExecuting(true);
    setResults([]);
    const tokenAddress = normalizeAddress(config.tokenAddress ?? "");
    const decimals = config.assetType === "native" ? 18 : config.tokenDecimals ?? 18;

    for (const recipient of preview.validRecipients) {
      try {
        const value = parseTokenAmount(recipient.amount, decimals);
        const hash =
          config.assetType === "native"
            ? await sendNative(recipient.address, value, `${recipient.amount} PROS`)
            : await sendErc20(tokenAddress as Address, recipient.address, value, `${recipient.amount} ${config.tokenSymbol ?? "ERC20"}`);

        setResults((current) => [
          ...current,
          {
            recipient: recipient.address,
            amount: recipient.amount,
            hash,
            status: "pending"
          }
        ]);
      } catch (err) {
        setResults((current) => [
          ...current,
          {
            recipient: recipient.address,
            amount: recipient.amount,
            status: "failed",
            error: err instanceof Error ? err.message : "Wallet transaction failed."
          }
        ]);
      }
    }

    setIsExecuting(false);
  }

  const symbol = config.assetType === "native" ? "PROS" : config.tokenSymbol || "ERC20";

  return (
    <div>
      <PageHeader
        title="Batch Payment / Airdrop"
        description="Validate a recipient list, estimate total gas, and execute real Pharos payments with wallet approval."
        right={<WriteActionBadge />}
      />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <SoftCard className="space-y-6">
            <BatchAssetSelector config={config} onChange={setConfig} />
            <RecipientTableInput recipients={config.recipients} onChange={(recipients) => setConfig({ ...config, recipients })} />
            <CSVPasteBox value={csv} onChange={setCsv} onImport={() => importCsvRows()} />
            <CSVUploader
              onLoad={(value) => {
                setCsv(value);
                importCsvRows(value);
              }}
            />
            <Button
              type="button"
              onClick={prepare}
              disabled={isPreparing}
            >
              {isPreparing ? "Preparing..." : "Validate and estimate batch"}
            </Button>
          </SoftCard>
          <WarningBox>Batch transfer can move funds to many recipients. Check invalid and duplicate rows before confirming.</WarningBox>
          {error ? <ErrorState message={error} /> : null}
        </div>
        <div className="space-y-6">
          <BatchValidationResult preview={preview} />
          <BatchPreviewCard preview={preview} symbol={symbol} />
          {preview ? <BatchConfirmButton disabled={!preview.canSubmit} isWriting={isExecuting} onConfirm={execute} /> : null}
          <BatchResultCard items={results} />
        </div>
      </div>
    </div>
  );
}
