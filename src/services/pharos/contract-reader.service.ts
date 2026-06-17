import type { Address } from "viem";
import { analyzeContract, readContractFunction } from "../blockchain/contract.service";

export const contractReaderService = {
  analyze: (input: { address: Address; abiText?: string; userAddress?: Address }) => analyzeContract(input),
  read: readContractFunction
};
