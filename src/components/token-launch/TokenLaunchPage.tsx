"use client";

import { useState } from "react";
import type { Abi, Hash, Hex } from "viem";
import { useAccount } from "wagmi";
import {
  Button,
  ErrorState,
  PageHeader,
  SoftCard,
  WarningBox,
  WriteActionBadge
} from "@/components/shared";
import type { GeneratedTokenContract, TokenLaunchConfig } from "@/types/token-launch";
import type { GasEstimate } from "@/types/transaction";
import { tokenLaunchService } from "@/services/pharos/token-launch.service";
import { useTransactionStatus } from "@/hooks/useTransactionStatus";
import { useWriteTransaction } from "@/hooks/useWriteTransaction";
import { DeployButton } from "./DeployButton";
import { DeploymentPreviewCard } from "./DeploymentPreviewCard";
import { DeploymentResultCard } from "./DeploymentResultCard";
import { GeneratedContractPreview } from "./GeneratedContractPreview";
import { TokenConfigForm } from "./TokenConfigForm";
import { VerifyContractButton } from "./VerifyContractButton";

const defaultConfig: TokenLaunchConfig = {
  name: "",
  symbol: "",
  initialSupply: "",
  decimals: 18,
  mintable: false,
  burnable: false,
  ownable: true,
  pausable: false
};

export function TokenLaunchPage() {
  const { address } = useAccount();
  const [config, setConfig] = useState<TokenLaunchConfig>(defaultConfig);
  const [generated, setGenerated] = useState<GeneratedTokenContract>();
  const [estimate, setEstimate] = useState<GasEstimate>();
  const [hash, setHash] = useState<Hash>();
  const [error, setError] = useState<string>();
  const [isGenerating, setIsGenerating] = useState(false);
  const { deployContract, isWriting, error: writeError } = useWriteTransaction();
  const { status } = useTransactionStatus(hash);

  async function generate() {
    if (!address) {
      setError("Wallet is not connected. Connect wallet before generating a deployment preview.");
      return;
    }
    setIsGenerating(true);
    setError(undefined);
    setEstimate(undefined);
    try {
      const response = await fetch("/api/token/generate-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);
      setGenerated(payload.data);
      const gas = await tokenLaunchService.deploymentPreview({
        from: address,
        bytecode: payload.data.bytecode as Hex
      });
      setEstimate(gas);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Token generation failed.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function deploy() {
    if (!generated?.abi || !generated.bytecode) return;
    if (!address) {
      setError("Wallet is not connected. Connect wallet before deployment.");
      return;
    }
    const txHash = await deployContract(generated.abi as Abi, generated.bytecode as Hex);
    setHash(txHash);
  }

  return (
    <div>
      <PageHeader
        title="Token Launch Assistant"
        description="Generate, compile, preview, and deploy a real ERC20 token on Pharos through the connected wallet."
        right={<WriteActionBadge />}
      />

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <SoftCard>
            <TokenConfigForm config={config} onChange={setConfig} />
            <div className="mt-4">
              <Button
                type="button"
                onClick={generate}
                disabled={isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate source and estimate gas"}
              </Button>
            </div>
          </SoftCard>
          <WarningBox>
            Deployment only starts after you review the generated source, click confirm, and approve the transaction in your wallet.
          </WarningBox>
          {error ? <ErrorState message={error} /> : null}
          {writeError ? <ErrorState title="Wallet action failed" message={writeError} /> : null}
        </div>

        <div className="space-y-6">
          <GeneratedContractPreview contract={generated} />
          <DeploymentPreviewCard estimate={estimate} />
          {generated && estimate ? <DeployButton disabled={!generated.bytecode || !address} isWriting={isWriting} onDeploy={deploy} /> : null}
          {generated && estimate && !address ? (
            <WarningBox>Connect wallet before opening deployment confirmation.</WarningBox>
          ) : null}
          <DeploymentResultCard status={status} />
          <VerifyContractButton disabled={!status?.contractAddress} />
        </div>
      </div>
    </div>
  );
}
