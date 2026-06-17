"use client";

import { useState } from "react";
import type { ContractAnalysis } from "@/types/contract";
import { useAccount } from "wagmi";
import {
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  ReadOnlyBadge,
  RealTimeBadge,
  SoftCard,
  WarningBox
} from "@/components/shared";
import { contractReaderService } from "@/services/pharos/contract-reader.service";
import { normalizeAddress } from "@/utils/validation";
import { ABIInput } from "./ABIInput";
import { AIContractExplanation } from "./AIContractExplanation";
import { ContractAddressInput } from "./ContractAddressInput";
import { ContractInfoCard } from "./ContractInfoCard";
import { FunctionListTable } from "./FunctionListTable";
import { ReadFunctionExecutor } from "./ReadFunctionExecutor";
import { TokenInfoCard } from "./TokenInfoCard";

export function ContractReaderPage() {
  const { address: userAddress } = useAccount();
  const [contractAddress, setContractAddress] = useState("");
  const [abiText, setAbiText] = useState("");
  const [analysis, setAnalysis] = useState<ContractAnalysis>();
  const [explanation, setExplanation] = useState<string>();
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  async function analyze() {
    const address = normalizeAddress(contractAddress);
    if (!address) {
      setError("Invalid contract address.");
      return;
    }

    setIsLoading(true);
    setError(undefined);
    setExplanation(undefined);
    try {
      const result = await contractReaderService.analyze({
        address,
        abiText,
        userAddress
      });
      setAnalysis(result);
      const aiResponse = await fetch("/api/contract/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result)
      });
      const aiPayload = await aiResponse.json();
      if (aiPayload.ok) setExplanation(aiPayload.data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Contract analysis failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Smart Contract Reader"
        description="Read and explain Pharos contracts from real RPC data and user-supplied ABI. This tool does not invent ABI, owner, token supply, or verification state."
        right={
          <div className="flex gap-2">
            <ReadOnlyBadge />
            <RealTimeBadge />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <SoftCard className="space-y-4">
            <ContractAddressInput value={contractAddress} onChange={setContractAddress} />
            <ABIInput value={abiText} onChange={setAbiText} />
            <Button type="button" onClick={analyze} disabled={isLoading}>
              {isLoading ? "Reading..." : "Analyze contract"}
            </Button>
          </SoftCard>
          <WarningBox>
            This tool helps explain contract data from available sources. It is not a formal security audit.
          </WarningBox>
          {error ? <ErrorState message={error} /> : null}
        </div>

        <div className="space-y-6">
          {!analysis ? (
            <EmptyState title="No contract loaded" message="Enter a Pharos contract address and optionally paste ABI to read custom functions." />
          ) : null}
          <ContractInfoCard analysis={analysis} />
          <TokenInfoCard tokenInfo={analysis?.tokenInfo} />
          {analysis?.riskNotes.length ? (
            <SoftCard>
              <h3 className="font-semibold text-pharos-ink">Reader notes</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-pharos-muted">
                {analysis.riskNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </SoftCard>
          ) : null}
          {analysis?.error ? <ErrorState title="Contract reader warning" message={analysis.error} /> : null}
          <FunctionListTable title="Read functions" functions={analysis?.readFunctions ?? []} />
          <FunctionListTable title="Write functions" functions={analysis?.writeFunctions ?? []} />
          <ReadFunctionExecutor address={analysis?.address} abi={analysis?.abi} />
          <AIContractExplanation explanation={explanation} />
        </div>
      </div>
    </div>
  );
}
