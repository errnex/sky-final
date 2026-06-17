"use client";

import { useEffect, useMemo } from "react";
import { EmptyState, ExplorerLink, SoftCard } from "@/components/shared";
import { getTransactionStatus } from "@/services/blockchain/transaction.service";
import { useTransactionHistoryStore } from "@/store/transaction-history.store";
import { formatDateTime, shortenAddress } from "@/utils/format";

export function LocalActionHistoryTable() {
  const items = useTransactionHistoryStore((state) => state.items);
  const updateItem = useTransactionHistoryStore((state) => state.updateItem);
  const pendingItems = useMemo(() => items.filter((item) => item.status === "pending"), [items]);
  const pendingSignature = pendingItems.map((item) => `${item.id}:${item.hash}`).join("|");

  useEffect(() => {
    if (!pendingItems.length) return;

    let cancelled = false;
    let timeout: number;

    async function refreshPending() {
      await Promise.all(
        pendingItems.map(async (item) => {
          const status = await getTransactionStatus(item.hash);
          if (cancelled || (status.status !== "confirmed" && status.status !== "failed")) return;

          updateItem(item.id, {
            status: status.status,
            gasUsed: status.gasUsed,
            confirmedAt: Date.now(),
            explorerUrl: status.explorerUrl
          });
        })
      );

      if (!cancelled) {
        timeout = window.setTimeout(refreshPending, 5000);
      }
    }

    refreshPending();

    return () => {
      cancelled = true;
      if (timeout) window.clearTimeout(timeout);
    };
  }, [pendingItems, pendingSignature, updateItem]);

  if (!items.length) {
    return (
      <EmptyState
        title="No local transaction history"
        message="Transactions will appear here only after this browser sends real wallet-approved actions from the app."
      />
    );
  }

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Local action history</h3>
      <div className="mt-4 overflow-x-auto pharos-scrollbar">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-pharos-line text-xs uppercase text-pharos-muted">
            <tr>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2 pr-4">From</th>
              <th className="py-2 pr-4">To</th>
              <th className="py-2 pr-4">Value</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Created</th>
              <th className="py-2">Tx</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-3 pr-4 font-medium text-pharos-ink">{item.actionType}</td>
                <td className="py-3 pr-4 text-pharos-muted">{shortenAddress(item.from)}</td>
                <td className="py-3 pr-4 text-pharos-muted">{shortenAddress(item.to)}</td>
                <td className="py-3 pr-4 text-pharos-muted">{item.value ?? "-"}</td>
                <td className="py-3 pr-4 text-pharos-muted">{item.status}</td>
                <td className="py-3 pr-4 text-pharos-muted">{formatDateTime(item.createdAt)}</td>
                <td className="py-3">
                  <ExplorerLink href={item.explorerUrl} label="Open tx" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SoftCard>
  );
}
