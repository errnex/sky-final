"use client";

import { useChainId } from "wagmi";
import { pharosPacific } from "@/config/chains";
import { SwitchNetworkPrompt } from "./SwitchNetworkPrompt";

export function NetworkGuard({ children }: { children: React.ReactNode }) {
  const chainId = useChainId();

  if (chainId !== pharosPacific.id) {
    return <SwitchNetworkPrompt />;
  }

  return <>{children}</>;
}
