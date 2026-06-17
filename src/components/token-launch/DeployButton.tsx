"use client";

import { Button } from "@/components/shared";

export function DeployButton({
  disabled,
  isWriting,
  onDeploy
}: {
  disabled: boolean;
  isWriting: boolean;
  onDeploy: () => void;
}) {
  return (
    <Button type="button" onClick={onDeploy} disabled={disabled || isWriting}>
      {isWriting ? "Waiting for wallet..." : "Confirm and deploy"}
    </Button>
  );
}
