import type { Address, Hex } from "viem";
import { estimateDeployment } from "./transaction.service";

export async function buildDeploymentPreview(input: { from: Address; bytecode: Hex }) {
  return estimateDeployment(input);
}

export async function verifyContract() {
  if (!process.env.SOURCIFY_API_URL) {
    return {
      verified: false,
      error: "Verification API is not configured. Set SOURCIFY_API_URL or connect an explorer verification backend."
    };
  }

  return {
    verified: false,
    error: "Verification backend is configured but not implemented for this explorer in the MVP."
  };
}
