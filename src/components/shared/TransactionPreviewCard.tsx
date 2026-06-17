import type { TransactionPreview } from "@/types/transaction";
import { SoftCard } from "./SoftCard";
import { WarningBox } from "./WarningBox";

export function TransactionPreviewCard({ preview }: { preview?: TransactionPreview }) {
  if (!preview) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Transaction preview</h3>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-pharos-muted">From</dt>
          <dd className="break-all font-medium text-pharos-ink">{preview.from}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">To</dt>
          <dd className="break-all font-medium text-pharos-ink">{preview.to}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Asset</dt>
          <dd className="font-medium text-pharos-ink">{preview.asset}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Amount</dt>
          <dd className="font-medium text-pharos-ink">{preview.amount}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Network</dt>
          <dd className="font-medium text-pharos-ink">{preview.network}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Estimated total cost</dt>
          <dd className="font-medium text-pharos-ink">{preview.estimatedTotalCost}</dd>
        </div>
      </dl>
      {preview.warnings.length ? (
        <div className="mt-4 space-y-3">
          {preview.warnings.map((warning) => (
            <WarningBox key={warning.code}>{warning.message}</WarningBox>
          ))}
        </div>
      ) : null}
    </SoftCard>
  );
}
