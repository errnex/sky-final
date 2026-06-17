"use client";

import { hashMessage } from "viem";
import { useAccount, useChainId, useSignMessage } from "wagmi";
import { useWalletSessionStore } from "@/store/wallet-session.store";
import { Button } from "./Button";

function createSessionMessage(address: string, chainId: number) {
  return [
    "Sailor Pharos Action Agent session verification",
    `Wallet: ${address}`,
    `Chain ID: ${chainId}`,
    "This read-only signature only unlocks the dashboard session.",
    "It cannot send transactions or move funds."
  ].join("\n");
}

export function SignMessageButton() {
  const { address } = useAccount();
  const chainId = useChainId();
  const setSession = useWalletSessionStore((state) => state.setSession);
  const { signMessageAsync, isPending } = useSignMessage();

  async function signSession() {
    if (!address) return;
    const message = createSessionMessage(address, chainId);
    await signMessageAsync({ message });
    setSession({
      address,
      chainId,
      messageHash: hashMessage(message),
      signedAt: Date.now()
    });
  }

  return (
    <Button type="button" onClick={signSession} disabled={!address || isPending}>
      {isPending ? "Waiting for signature..." : "Sign read-only session"}
    </Button>
  );
}
