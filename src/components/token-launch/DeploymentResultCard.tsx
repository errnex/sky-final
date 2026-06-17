import type { TxStatusResult } from "@/types/transaction";
import { ExplorerLink, SoftCard, TransactionStatusCard } from "@/components/shared";
import { getExplorerAddressUrl } from "@/config/chains";

export function DeploymentResultCard({ status }: { status?: TxStatusResult }) {
  if (!status) return null;

  return (
    <div className="space-y-4">
      <TransactionStatusCard status={status} />
      {status.contractAddress ? (
        <SoftCard>
          <h3 className="font-semibold text-pharos-ink">Contract address</h3>
          <p className="mt-2 break-all text-sm text-pharos-muted">{status.contractAddress}</p>
          <div className="mt-4">
            <ExplorerLink href={getExplorerAddressUrl(status.contractAddress)} label="Open token contract" />
          </div>
        </SoftCard>
      ) : null}
    </div>
  );
}
