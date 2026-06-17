import type { GasEstimate } from "@/types/transaction";
import { GasEstimateCard, SoftCard, WarningBox } from "@/components/shared";

export function DeploymentPreviewCard({ estimate }: { estimate?: GasEstimate }) {
  if (!estimate) return null;

  return (
    <div className="space-y-4">
      <GasEstimateCard estimate={estimate} />
      <SoftCard>
        <h3 className="font-semibold text-pharos-ink">Deployment preview</h3>
        <p className="mt-2 text-sm leading-6 text-pharos-muted">
          This deploys compiled ERC20 bytecode from your connected wallet on Pharos Pacific Mainnet. No server signer or private key is used.
        </p>
        <div className="mt-4">
          <WarningBox>Review the source code and gas estimate before opening wallet confirmation.</WarningBox>
        </div>
      </SoftCard>
    </div>
  );
}
