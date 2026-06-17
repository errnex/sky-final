"use client";

import { Wallet } from "lucide-react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Button } from "./Button";
import { shortenAddress } from "@/utils/format";

export function WalletConnectButton() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <Button type="button" variant="secondary" onClick={() => disconnect()}>
        {shortenAddress(address)}
      </Button>
    );
  }

  const connector = connectors[0];

  return (
    <Button type="button" onClick={() => connector && connect({ connector })} disabled={!connector || isPending}>
      <Wallet className="mr-2 h-4 w-4" />
      {isPending ? "Connecting..." : "Connect wallet"}
    </Button>
  );
}
