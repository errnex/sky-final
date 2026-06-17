import type { Address } from "viem";
import { erc20Abi } from "@/config/abis";
import { pharosPublicClient } from "./client";

export async function getNativeBalance(address: Address) {
  return pharosPublicClient.getBalance({ address });
}

export async function getErc20Balance(address: Address, tokenAddress: Address) {
  return pharosPublicClient.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [address]
  });
}

export async function getErc20Metadata(tokenAddress: Address) {
  const [name, symbol, decimals, totalSupply] = await Promise.allSettled([
    pharosPublicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "name" }),
    pharosPublicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "symbol" }),
    pharosPublicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "decimals" }),
    pharosPublicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "totalSupply" })
  ]);

  return {
    name: name.status === "fulfilled" ? name.value : undefined,
    symbol: symbol.status === "fulfilled" ? symbol.value : undefined,
    decimals: decimals.status === "fulfilled" ? Number(decimals.value) : undefined,
    totalSupply: totalSupply.status === "fulfilled" ? totalSupply.value : undefined
  };
}
