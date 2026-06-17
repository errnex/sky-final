import type { GasEstimate } from "@/types/transaction";
import { SoftCard } from "./SoftCard";

export function GasEstimateCard({ estimate }: { estimate?: GasEstimate }) {
  if (!estimate) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Gas estimate</h3>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-pharos-muted">Gas units</dt>
          <dd className="font-medium text-pharos-ink">{estimate.gas.toString()}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Gas price</dt>
          <dd className="font-medium text-pharos-ink">{estimate.gasPrice.toString()} wei</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Estimated fee</dt>
          <dd className="font-medium text-pharos-ink">{estimate.formattedFee} PROS</dd>
        </div>
      </dl>
    </SoftCard>
  );
}
