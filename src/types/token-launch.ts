import type { Abi, Address, Hash, Hex } from "viem";

export type TokenLaunchConfig = {
  name: string;
  symbol: string;
  initialSupply: string;
  decimals: number;
  mintable: boolean;
  burnable: boolean;
  ownable: boolean;
  pausable: boolean;
};

export type GeneratedTokenContract = {
  source: string;
  contractName: string;
  abi?: Abi;
  bytecode?: Hex;
  compilerVersion?: string;
};

export type DeploymentResult = {
  hash: Hash;
  contractAddress?: Address;
  status: "pending" | "confirmed" | "failed";
  explorerUrl: string;
  error?: string;
};
