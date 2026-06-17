"use client";

import { useAccount, useChainId } from "wagmi";
import { pharosPacific } from "@/config/chains";
import { useWalletSessionStore } from "@/store/wallet-session.store";
import { SignMessageButton } from "./SignMessageButton";
import { SoftCard } from "./SoftCard";
import { SwitchNetworkPrompt } from "./SwitchNetworkPrompt";
import { WalletOptionGrid } from "./WalletOptionGrid";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { address, chainId: accountChainId, isConnected } = useAccount();
  const fallbackChainId = useChainId();
  const chainId = accountChainId ?? fallbackChainId;
  const session = useWalletSessionStore((state) => state.session);

  if (!isConnected || !address) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pharos-soft px-4 py-10">
        <SoftCard className="grid w-full max-w-5xl gap-8 p-6 sm:p-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <div className="inline-flex rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                Pharos wallet access
              </div>
              <h2 className="mt-5 text-3xl font-semibold text-pharos-ink">Choose your wallet</h2>
              <p className="mt-4 text-base leading-7 text-pharos-muted">
                Connect Rabby, MetaMask, OKX Wallet, Trust Wallet, WalletConnect, or another injected wallet to unlock the
                dashboard. Write actions still require a wallet confirmation before anything is sent.
              </p>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              This app never asks for a private key. Keep every Pharos transaction review inside your wallet popup.
            </div>
          </div>
          <WalletOptionGrid />
        </SoftCard>
      </div>
    );
  }

  if (chainId !== pharosPacific.id) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <SwitchNetworkPrompt />
      </div>
    );
  }

  if (!session || session.address.toLowerCase() !== address.toLowerCase() || session.chainId !== chainId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pharos-soft p-6">
        <SoftCard className="max-w-xl p-6">
          <div className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Read-only gate
          </div>
          <h2 className="mt-5 text-2xl font-semibold text-pharos-ink">Session signature required</h2>
          <p className="mt-3 text-sm leading-6 text-pharos-muted">
            Sign a read-only session message before opening the dashboard. This signature does not authorize transactions.
          </p>
          <div className="mt-4">
            <SignMessageButton />
          </div>
        </SoftCard>
      </div>
    );
  }

  return <>{children}</>;
}
