"use client";

import { QueryClient } from "@tanstack/react-query";
import { createConfig, http } from "wagmi";
import { injected, walletConnect } from "wagmi/connectors";
import { pharosPacific } from "@/config/chains";

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

const connectors = walletConnectProjectId
  ? [
      injected({ shimDisconnect: true }),
      walletConnect({
        projectId: walletConnectProjectId,
        showQrModal: true
      })
    ]
  : [injected({ shimDisconnect: true })];

export const wagmiConfig = createConfig({
  chains: [pharosPacific],
  connectors,
  transports: {
    [pharosPacific.id]: http(pharosPacific.rpcUrls.default.http[0])
  },
  ssr: true
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});
