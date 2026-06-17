import type { BatchExecutionItem } from "@/types/batch-payment";
import { Badge, ExplorerLink, SoftCard } from "@/components/shared";
import { getExplorerTxUrl } from "@/config/chains";

export function BatchResultCard({ items }: { items: BatchExecutionItem[] }) {
  if (!items.length) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Batch execution result</h3>
      <div className="mt-4 overflow-x-auto pharos-scrollbar">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-pharos-line text-xs uppercase text-pharos-muted">
            <tr>
              <th className="py-2 pr-4">Recipient</th>
              <th className="py-2 pr-4">Amount</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Tx</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.recipient} className="border-b border-gray-100">
                <td className="py-3 pr-4 break-all text-pharos-ink">{item.recipient}</td>
                <td className="py-3 pr-4 text-pharos-muted">{item.amount}</td>
                <td className="py-3 pr-4">
                  <Badge tone={item.status === "failed" ? "red" : item.status === "confirmed" ? "green" : "amber"}>{item.status}</Badge>
                  {item.error ? <p className="mt-1 text-xs text-red-700">{item.error}</p> : null}
                </td>
                <td className="py-3">{item.hash ? <ExplorerLink href={getExplorerTxUrl(item.hash)} label="Open tx" /> : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SoftCard>
  );
}
