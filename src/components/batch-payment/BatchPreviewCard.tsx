import type { BatchPreview } from "@/types/batch-payment";
import { GasEstimateCard, SoftCard, WarningBox } from "@/components/shared";

export function BatchPreviewCard({ preview, symbol }: { preview?: BatchPreview; symbol: string }) {
  if (!preview) return null;

  return (
    <div className="space-y-4">
      <SoftCard>
        <h3 className="font-semibold text-pharos-ink">Batch preview</h3>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-pharos-muted">Total transfer amount</dt>
            <dd className="font-medium text-pharos-ink">
              {preview.totalAmount} {symbol}
            </dd>
          </div>
          <div>
            <dt className="text-pharos-muted">Valid recipients</dt>
            <dd className="font-medium text-pharos-ink">{preview.validRecipients.length}</dd>
          </div>
        </dl>
        <div className="mt-4 space-y-3">
          {preview.warnings.map((warning) => (
            <WarningBox key={warning}>{warning}</WarningBox>
          ))}
        </div>
      </SoftCard>
      <GasEstimateCard estimate={preview.gas} />
    </div>
  );
}
