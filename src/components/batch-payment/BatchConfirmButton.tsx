"use client";

import { Button } from "@/components/shared";

export function BatchConfirmButton({
  disabled,
  isWriting,
  onConfirm
}: {
  disabled: boolean;
  isWriting: boolean;
  onConfirm: () => void;
}) {
  return (
    <Button type="button" onClick={onConfirm} disabled={disabled || isWriting}>
      {isWriting ? "Executing batch..." : disabled ? "Resolve batch warnings before confirming" : "Confirm batch and open wallet"}
    </Button>
  );
}
