"use client";

import { Button } from "@/components/shared";

export function ConfirmTransactionButton({
  canSubmit,
  isWriting,
  onConfirm
}: {
  canSubmit: boolean;
  isWriting: boolean;
  onConfirm: () => void;
}) {
  return (
    <Button type="button" onClick={onConfirm} disabled={!canSubmit || isWriting}>
      {isWriting ? "Waiting for wallet..." : canSubmit ? "Confirm and open wallet" : "Resolve warnings before confirming"}
    </Button>
  );
}
