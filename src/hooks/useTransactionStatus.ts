"use client";

import { useEffect, useState } from "react";
import type { Hash } from "viem";
import type { TxStatusResult } from "@/types/transaction";
import { getTransactionStatus } from "@/services/blockchain/transaction.service";

export function useTransactionStatus(hash?: Hash) {
  const [status, setStatus] = useState<TxStatusResult>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!hash) return;
    let cancelled = false;
    let timeout: number;

    async function poll() {
      try {
        const result = await getTransactionStatus(hash as Hash);
        if (cancelled) return;
        setStatus(result);
        if (result.status === "pending" || result.status === "not_found") {
          timeout = window.setTimeout(poll, 5000);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to check transaction status.");
      }
    }

    poll();
    return () => {
      cancelled = true;
      if (timeout) window.clearTimeout(timeout);
    };
  }, [hash]);

  return { status, error };
}
