import { getAddress, isAddress } from "viem";

export function normalizeAddress(address: string) {
  if (!isAddress(address)) return null;
  return getAddress(address);
}

export function isPositiveAmount(value: string) {
  if (!value || Number.isNaN(Number(value))) return false;
  return Number(value) > 0;
}

export function safeJsonParse<T>(value: string): { value?: T; error?: string } {
  try {
    return { value: JSON.parse(value) as T };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Invalid JSON"
    };
  }
}
