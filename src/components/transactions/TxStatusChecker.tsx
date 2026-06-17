"use client";

import { useState } from "react";
import type { TxStatusResult } from "@/types/transaction";
import { Button, ErrorState, Field, Input, SoftCard, TransactionStatusCard } from "@/components/shared";

export function TxStatusChecker() {
  const [hash, setHash] = useState("");
  const [status, setStatus] = useState<TxStatusResult>();
  const [error, setError] = useState<string>();
  const [isChecking, setIsChecking] = useState(false);

  async function check() {
    setIsChecking(true);
    setError(undefined);
    setStatus(undefined);
    try {
      const response = await fetch("/api/transaction/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hash })
      });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);
      setStatus(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction status check failed.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="space-y-4">
      <SoftCard className="space-y-4">
        <Field label="Check transaction hash">
          <Input value={hash} onChange={(event) => setHash(event.target.value)} placeholder="0x..." />
        </Field>
        <Button type="button" onClick={check} disabled={!hash || isChecking}>
          {isChecking ? "Checking..." : "Check status"}
        </Button>
      </SoftCard>
      {error ? <ErrorState message={error} /> : null}
      <TransactionStatusCard status={status} />
    </div>
  );
}
