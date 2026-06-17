"use client";

import { useState } from "react";
import { Button, ErrorState } from "@/components/shared";

export function VerifyContractButton({ disabled }: { disabled: boolean }) {
  const [error, setError] = useState<string>();

  function verify() {
    setError("Verification requires a configured explorer or Sourcify backend. No fake verification status is returned.");
  }

  return (
    <div className="space-y-3">
      <Button type="button" variant="secondary" onClick={verify} disabled={disabled}>
        Verify contract
      </Button>
      {error ? <ErrorState title="Verification unavailable" message={error} /> : null}
    </div>
  );
}
