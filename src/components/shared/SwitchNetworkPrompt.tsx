"use client";

import { useSwitchChain } from "wagmi";
import { pharosPacific } from "@/config/chains";
import { Button } from "./Button";
import { SoftCard } from "./SoftCard";

export function SwitchNetworkPrompt() {
  const { switchChain, isPending, error } = useSwitchChain();

  return (
    <SoftCard className="max-w-xl">
      <h2 className="text-lg font-semibold text-pharos-ink">Switch to Pharos</h2>
      <p className="mt-2 text-sm leading-6 text-pharos-muted">
        This dashboard only uses Pharos Pacific Mainnet. Switch networks before preparing or sending any action.
      </p>
      <Button className="mt-4" type="button" onClick={() => switchChain({ chainId: pharosPacific.id })} disabled={isPending}>
        {isPending ? "Switching..." : "Switch network"}
      </Button>
      {error ? <p className="mt-3 text-sm text-red-700">{error.message}</p> : null}
    </SoftCard>
  );
}
