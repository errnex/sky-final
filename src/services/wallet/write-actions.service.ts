"use client";

import type { Abi, Address, Hash, Hex, WalletClient } from "viem";
import { erc20Abi } from "@/config/abis";
import { pharosPacific } from "@/config/chains";

export async function sendNativeTransaction(input: {
  walletClient: WalletClient;
  account: Address;
  to: Address;
  value: bigint;
}): Promise<Hash> {
  return input.walletClient.sendTransaction({
    chain: pharosPacific,
    account: input.account,
    to: input.to,
    value: input.value
  });
}

export async function sendErc20Transfer(input: {
  walletClient: WalletClient;
  account: Address;
  tokenAddress: Address;
  to: Address;
  value: bigint;
}): Promise<Hash> {
  return input.walletClient.writeContract({
    chain: pharosPacific,
    account: input.account,
    address: input.tokenAddress,
    abi: erc20Abi,
    functionName: "transfer",
    args: [input.to, input.value]
  });
}

export async function deployContractWithWallet(input: {
  walletClient: WalletClient;
  account: Address;
  abi: Abi;
  bytecode: Hex;
}): Promise<Hash> {
  return input.walletClient.deployContract({
    chain: pharosPacific,
    account: input.account,
    abi: input.abi,
    bytecode: input.bytecode
  });
}
