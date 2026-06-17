"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { getNativeBalance } from "@/services/blockchain/balance.service";
import { formatBigInt } from "@/utils/format";
import { SoftCard } from "@/components/shared";

export function BalanceCheckCard({ address }: { address?: Address }) {
  const [balance, setBalance] = useState<string>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!address) return;
    getNativeBalance(address)
      .then((value) => setBalance(formatBigInt(value)))
      .catch((err) => setError(err instanceof Error ? err.message : "Balance check failed."));
  }, [address]);

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Balance check</h3>
      <p className="mt-2 text-sm text-pharos-muted">Current wallet native balance from Pharos RPC.</p>
      <div className="mt-4 text-2xl font-semibold text-pharos-ink">{balance ? `${balance} PROS` : "Unavailable"}</div>
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    </SoftCard>
  );
}
