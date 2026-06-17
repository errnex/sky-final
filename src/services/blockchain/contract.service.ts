import type { Abi, AbiFunction, Address } from "viem";
import { BaseError } from "viem";
import { erc20Abi } from "@/config/abis";
import type { ContractAnalysis, ContractFunctionInfo, TokenInfo } from "@/types/contract";
import { formatBigInt } from "@/utils/format";
import { pharosPublicClient } from "./client";

function mapFunction(item: AbiFunction): ContractFunctionInfo {
  const kind = item.stateMutability === "view" || item.stateMutability === "pure" ? "read" : "write";

  return {
    name: item.name,
    kind,
    stateMutability: item.stateMutability,
    inputs: item.inputs.map((input, index) => ({
      name: input.name || `arg${index}`,
      type: input.type
    })),
    outputs: item.outputs.map((output, index) => ({
      name: output.name || `out${index}`,
      type: output.type
    }))
  };
}

export function parseAbiJson(abiText: string): Abi {
  const parsed = JSON.parse(abiText);
  const abi = Array.isArray(parsed) ? parsed : parsed?.abi;

  if (!Array.isArray(abi)) {
    throw new Error("ABI must be a JSON array, or a compiler/explorer JSON object with an abi array.");
  }
  return abi as Abi;
}

export function getFunctionsFromAbi(abi: Abi) {
  const functions = abi.filter((item): item is AbiFunction => item.type === "function").map(mapFunction);
  return {
    readFunctions: functions.filter((item) => item.kind === "read"),
    writeFunctions: functions.filter((item) => item.kind === "write"),
    events: abi.filter((item) => item.type === "event").map((item) => item.name ?? "UnnamedEvent")
  };
}

export async function getContractCode(address: Address) {
  return pharosPublicClient.getCode({ address });
}

export async function readContractFunction(input: {
  address: Address;
  abi: Abi;
  functionName: string;
  args: unknown[];
}) {
  return pharosPublicClient.readContract({
    address: input.address,
    abi: input.abi,
    functionName: input.functionName,
    args: input.args
  });
}

export async function detectTokenInfo(address: Address, userAddress?: Address): Promise<TokenInfo | undefined> {
  const [name, symbol, decimals, totalSupply, owner, userBalance] = await Promise.allSettled([
    pharosPublicClient.readContract({ address, abi: erc20Abi, functionName: "name" }),
    pharosPublicClient.readContract({ address, abi: erc20Abi, functionName: "symbol" }),
    pharosPublicClient.readContract({ address, abi: erc20Abi, functionName: "decimals" }),
    pharosPublicClient.readContract({ address, abi: erc20Abi, functionName: "totalSupply" }),
    pharosPublicClient.readContract({ address, abi: erc20Abi, functionName: "owner" }),
    userAddress
      ? pharosPublicClient.readContract({
          address,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [userAddress]
        })
      : Promise.reject(new Error("No user address"))
  ]);

  if (name.status !== "fulfilled" && symbol.status !== "fulfilled" && decimals.status !== "fulfilled") {
    return undefined;
  }

  const decimalValue = decimals.status === "fulfilled" ? Number(decimals.value) : 18;

  return {
    name: name.status === "fulfilled" ? name.value : undefined,
    symbol: symbol.status === "fulfilled" ? symbol.value : undefined,
    decimals: decimalValue,
    totalSupply: totalSupply.status === "fulfilled" ? formatBigInt(totalSupply.value, decimalValue) : undefined,
    owner: owner.status === "fulfilled" ? owner.value : undefined,
    userBalance: userBalance.status === "fulfilled" ? formatBigInt(userBalance.value, decimalValue) : undefined
  };
}

export async function analyzeContract(input: {
  address: Address;
  abiText?: string;
  userAddress?: Address;
}): Promise<ContractAnalysis> {
  const code = await getContractCode(input.address);
  if (!code || code === "0x") {
    return {
      address: input.address,
      verified: false,
      abiAvailable: false,
      readFunctions: [],
      writeFunctions: [],
      events: [],
      riskNotes: ["No contract code was found at this address."],
      error: "No contract code found at the address."
    };
  }

  let abi: Abi | undefined;
  let abiError: string | undefined;

  if (input.abiText?.trim()) {
    try {
      abi = parseAbiJson(input.abiText);
    } catch (error) {
      abiError = error instanceof Error ? error.message : "Invalid ABI JSON.";
    }
  }

  const functions = abi
    ? getFunctionsFromAbi(abi)
    : {
        readFunctions: [],
        writeFunctions: [],
        events: []
      };

  const tokenInfo = await detectTokenInfo(input.address, input.userAddress).catch(() => undefined);

  const riskNotes = [
    "This tool helps explain contract data from available sources. It is not a formal security audit."
  ];

  if (!abi) {
    riskNotes.push("ABI not available. Please paste ABI manually to read custom functions.");
  }
  if (abiError) {
    riskNotes.push(abiError);
  }

  return {
    address: input.address,
    verified: false,
    abiAvailable: Boolean(abi),
    abi,
    readFunctions: functions.readFunctions,
    writeFunctions: functions.writeFunctions,
    events: functions.events,
    tokenInfo,
    riskNotes
  };
}

export function formatContractError(error: unknown) {
  if (error instanceof BaseError) return error.shortMessage || error.message;
  return error instanceof Error ? error.message : "Read contract failed.";
}
