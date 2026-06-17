import type { TxStatusResult } from "@/types/transaction";
import { Badge } from "./Badges";
import { ExplorerLink } from "./ExplorerLink";
import { SoftCard } from "./SoftCard";

export function TransactionStatusCard({ status }: { status?: TxStatusResult }) {
  if (!status) return null;

  const tone = status.status === "confirmed" ? "green" : status.status === "failed" ? "red" : "amber";

  return (
    <SoftCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-pharos-ink">Transaction status</h3>
          <p className="mt-2 break-all text-sm text-pharos-muted">{status.hash}</p>
        </div>
        <Badge tone={tone}>{status.status}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        {status.blockNumber ? (
          <div>
            <dt className="text-pharos-muted">Block</dt>
            <dd className="font-medium text-pharos-ink">{status.blockNumber}</dd>
          </div>
        ) : null}
        {status.gasUsed ? (
          <div>
            <dt className="text-pharos-muted">Gas used</dt>
            <dd className="font-medium text-pharos-ink">{status.gasUsed}</dd>
          </div>
        ) : null}
        {status.effectiveGasPrice ? (
          <div>
            <dt className="text-pharos-muted">Effective gas price</dt>
            <dd className="font-medium text-pharos-ink">{status.effectiveGasPrice}</dd>
          </div>
        ) : null}
      </dl>
      {status.error ? <p className="mt-4 text-sm text-red-700">{status.error}</p> : null}
      <div className="mt-4">
        <ExplorerLink href={status.explorerUrl} />
      </div>
    </SoftCard>
  );
}
