"use client";

import { useState } from "react";
import type { GasEstimate } from "@/types/transaction";

export function useGasEstimate() {
  const [estimate, setEstimate] = useState<GasEstimate>();
  const [isEstimating, setIsEstimating] = useState(false);
  const [error, setError] = useState<string>();

  async function runEstimate(action: () => Promise<GasEstimate>) {
    setIsEstimating(true);
    setError(undefined);
    try {
      const result = await action();
      setEstimate(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gas estimation failed.";
      setError(message);
      throw err;
    } finally {
      setIsEstimating(false);
    }
  }

  return { estimate, isEstimating, error, runEstimate };
}
