import type { ContractAnalysis } from "@/types/contract";
import { Badge, ExplorerLink, SoftCard } from "@/components/shared";
import { getExplorerAddressUrl } from "@/config/chains";

export function ContractInfoCard({ analysis }: { analysis?: ContractAnalysis }) {
  if (!analysis) return null;

  return (
    <SoftCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-pharos-ink">Contract info</h3>
          <p className="mt-2 break-all text-sm text-pharos-muted">{analysis.address}</p>
        </div>
        <Badge tone={analysis.verified ? "green" : "amber"}>{analysis.verified ? "Verified" : "Not verified"}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-pharos-muted">ABI</dt>
          <dd className="font-medium text-pharos-ink">{analysis.abiAvailable ? "Available from pasted input" : "Not available"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Contract name</dt>
          <dd className="font-medium text-pharos-ink">{analysis.contractName ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Read functions</dt>
          <dd className="font-medium text-pharos-ink">{analysis.readFunctions.length}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Write functions</dt>
          <dd className="font-medium text-pharos-ink">{analysis.writeFunctions.length}</dd>
        </div>
      </dl>
      <div className="mt-4">
        <ExplorerLink href={getExplorerAddressUrl(analysis.address)} label="Open contract on PharosScan" />
      </div>
    </SoftCard>
  );
}
