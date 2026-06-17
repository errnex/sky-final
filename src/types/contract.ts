import type { Abi, Address } from "viem";

export type ContractFunctionKind = "read" | "write";

export type ContractFunctionInput = {
  name: string;
  type: string;
};

export type ContractFunctionInfo = {
  name: string;
  kind: ContractFunctionKind;
  stateMutability?: string;
  inputs: ContractFunctionInput[];
  outputs: ContractFunctionInput[];
};

export type TokenInfo = {
  name?: string;
  symbol?: string;
  decimals?: number;
  totalSupply?: string;
  owner?: Address;
  userBalance?: string;
};

export type ContractAnalysis = {
  address: Address;
  verified: boolean;
  contractName?: string;
  abiAvailable: boolean;
  abi?: Abi;
  readFunctions: ContractFunctionInfo[];
  writeFunctions: ContractFunctionInfo[];
  events: string[];
  tokenInfo?: TokenInfo;
  explanation?: string;
  riskNotes: string[];
  error?: string;
};

export type ReadContractRequest = {
  address: Address;
  abi: Abi;
  functionName: string;
  args: unknown[];
};
