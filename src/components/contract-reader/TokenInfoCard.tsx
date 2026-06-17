import type { TokenInfo } from "@/types/contract";
import { SoftCard } from "@/components/shared";

export function TokenInfoCard({ tokenInfo }: { tokenInfo?: TokenInfo }) {
  if (!tokenInfo) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Detected ERC20 data</h3>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-pharos-muted">Name</dt>
          <dd className="font-medium text-pharos-ink">{tokenInfo.name ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Symbol</dt>
          <dd className="font-medium text-pharos-ink">{tokenInfo.symbol ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Decimals</dt>
          <dd className="font-medium text-pharos-ink">{tokenInfo.decimals ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Total supply</dt>
          <dd className="font-medium text-pharos-ink">{tokenInfo.totalSupply ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Owner</dt>
          <dd className="break-all font-medium text-pharos-ink">{tokenInfo.owner ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Your balance</dt>
          <dd className="font-medium text-pharos-ink">{tokenInfo.userBalance ?? "Unavailable"}</dd>
        </div>
      </dl>
    </SoftCard>
  );
}
