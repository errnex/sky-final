import type { GeneratedTokenContract } from "@/types/token-launch";
import { CopyButton, SoftCard } from "@/components/shared";

export function GeneratedContractPreview({ contract }: { contract?: GeneratedTokenContract }) {
  if (!contract) return null;

  return (
    <SoftCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-pharos-ink">Generated contract source</h3>
          <p className="mt-2 text-sm text-pharos-muted">{contract.contractName}</p>
        </div>
        <CopyButton value={contract.source} />
      </div>
      <pre className="mt-4 max-h-[420px] overflow-auto rounded-md bg-gray-950 p-4 text-xs leading-5 text-gray-50 pharos-scrollbar">
        {contract.source}
      </pre>
    </SoftCard>
  );
}
