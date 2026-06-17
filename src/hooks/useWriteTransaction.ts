"use client";

import { useState } from "react";
import { toHex } from "viem";
import type { Abi, Address, Hash, Hex, WalletClient } from "viem";
import { useAccount, useSwitchChain } from "wagmi";
import { getWalletClient } from "wagmi/actions";
import { getExplorerTxUrl, pharosPacific } from "@/config/chains";
import { wagmiConfig } from "@/lib/wagmi";
import { useTransactionHistoryStore } from "@/store/transaction-history.store";
import {
  deployContractWithWallet,
  sendErc20Transfer,
  sendNativeTransaction
} from "@/services/wallet/write-actions.service";

export function useWriteTransaction() {
  const { address } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const addItem = useTransactionHistoryStore((state) => state.addItem);
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState<string>();

  function record(hash: Hash, actionType: string, to?: Address, value?: string) {
    if (!address) return;
    addItem({
      id: `${Date.now()}-${hash}`,
      hash,
      actionType,
      from: address,
      to,
      value,
      status: "pending",
      createdAt: Date.now(),
      explorerUrl: getExplorerTxUrl(hash)
    });
  }

  async function requestInjectedSwitch() {
    if (typeof window === "undefined") return;
    const provider = (window as Window & {
      ethereum?: {
        request?: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      };
    }).ethereum;

    if (!provider?.request) return;

    const chainId = toHex(pharosPacific.id);
    try {
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId }]
      });
    } catch (switchError) {
      const code = (switchError as { code?: number }).code;
      if (code !== 4902) throw switchError;

      await provider.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId,
            chainName: pharosPacific.name,
            nativeCurrency: pharosPacific.nativeCurrency,
            rpcUrls: pharosPacific.rpcUrls.default.http,
            blockExplorerUrls: [pharosPacific.blockExplorers.default.url]
          }
        ]
      });
    }
  }

  async function switchWalletToPharos() {
    try {
      await switchChainAsync({ chainId: pharosPacific.id });
    } catch {
      await requestInjectedSwitch();
    }
  }

  async function ensurePharosWalletClient(client: WalletClient) {
    const currentChainId = await client.getChainId();
    if (currentChainId === pharosPacific.id) return client;

    await switchWalletToPharos();

    const refreshedClient = await getWalletClient(wagmiConfig, {
      account: address,
      chainId: pharosPacific.id
    });

    if (!refreshedClient) {
      throw new Error("Wallet provider is not ready after switching networks. Reconnect your wallet and try again.");
    }

    const refreshedChainId = await refreshedClient.getChainId();
    if (refreshedChainId !== pharosPacific.id) {
      throw new Error(
        `Your wallet is still on chain ${refreshedChainId}. Switch your wallet to Pharos Pacific Mainnet (chain ${pharosPacific.id}) and try again.`
      );
    }

    return refreshedClient;
  }

  async function requireWallet() {
    if (!address) {
      throw new Error("Wallet is not connected.");
    }

    const client = await getWalletClient(wagmiConfig, {
      account: address,
      chainId: pharosPacific.id
    });

    if (!client) {
      throw new Error("Wallet provider is not ready. Reconnect your wallet and try again.");
    }

    return { address, walletClient: await ensurePharosWalletClient(client) };
  }

  async function sendNative(to: Address, value: bigint, displayValue: string) {
    setIsWriting(true);
    setError(undefined);
    try {
      const wallet = await requireWallet();
      const hash = await sendNativeTransaction({
        walletClient: wallet.walletClient,
        account: wallet.address,
        to,
        value
      });
      record(hash, "Send native PROS", to, displayValue);
      return hash;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction failed.");
      throw err;
    } finally {
      setIsWriting(false);
    }
  }

  async function sendErc20(tokenAddress: Address, to: Address, value: bigint, displayValue: string) {
    setIsWriting(true);
    setError(undefined);
    try {
      const wallet = await requireWallet();
      const hash = await sendErc20Transfer({
        walletClient: wallet.walletClient,
        account: wallet.address,
        tokenAddress,
        to,
        value
      });
      record(hash, "Send ERC20", to, displayValue);
      return hash;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction failed.");
      throw err;
    } finally {
      setIsWriting(false);
    }
  }

  async function deployContract(abi: Abi, bytecode: Hex) {
    setIsWriting(true);
    setError(undefined);
    try {
      const wallet = await requireWallet();
      const hash = await deployContractWithWallet({
        walletClient: wallet.walletClient,
        account: wallet.address,
        abi,
        bytecode
      });
      record(hash, "Deploy ERC20 token");
      return hash;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deployment failed.");
      throw err;
    } finally {
      setIsWriting(false);
    }
  }

  return { sendNative, sendErc20, deployContract, isWriting, error };
}
