import type { Abi, AbiFunction, Address } from "viem";
import { parseAbiJson } from "../blockchain/contract.service";

function findFunction(abi: Abi, functionName: string) {
  return abi.find(
    (item): item is AbiFunction => item.type === "function" && item.name === functionName
  );
}

export function generateContractScripts(input: {
  address: Address;
  abiText: string;
  functionName: string;
  parameters: string;
}) {
  const abi = parseAbiJson(input.abiText);
  const fn = findFunction(abi, input.functionName);
  if (!fn) throw new Error("Function name was not found in the ABI.");

  const args = input.parameters.trim() ? JSON.parse(input.parameters) : [];
  if (!Array.isArray(args)) throw new Error("Parameters must be a JSON array.");

  const abiJson = JSON.stringify([fn], null, 2);
  const argsJson = JSON.stringify(args, null, 2);
  const isReadOnly = fn.stateMutability === "view" || fn.stateMutability === "pure";

  return {
    mode: isReadOnly ? "read-only" : "write-action",
    explanation: `${input.functionName} is a ${fn.stateMutability} function with ${fn.inputs.length} input parameter(s).`,
    safetyNote: isReadOnly
      ? "This generated script performs a read-only call."
      : "This generated script is a write action. It must only be run with a wallet or signer you control after reviewing the transaction.",
    scripts: {
      viem: `import { createPublicClient, http } from "viem";
import { pharosPacific } from "./chains";

const client = createPublicClient({
  chain: pharosPacific,
  transport: http("https://rpc.pharos.xyz/")
});

const result = await client.${isReadOnly ? "readContract" : "simulateContract"}({
  address: "${input.address}",
  abi: ${abiJson},
  functionName: "${input.functionName}",
  args: ${argsJson}
});

console.log(result);`,
      ethers: `import { Contract, JsonRpcProvider } from "ethers";

const provider = new JsonRpcProvider("https://rpc.pharos.xyz/");
const abi = ${abiJson};
const contract = new Contract("${input.address}", abi, provider);

const result = await contract["${input.functionName}"](...${argsJson});
console.log(result);`,
      web3: `import Web3 from "web3";

const web3 = new Web3("https://rpc.pharos.xyz/");
const abi = ${abiJson};
const contract = new web3.eth.Contract(abi, "${input.address}");

const result = await contract.methods["${input.functionName}"](...${argsJson}).call();
console.log(result);`,
      curl: `curl https://rpc.pharos.xyz/ \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_call","params":[{"to":"${input.address}","data":"ENCODED_CALLDATA_HERE"},"latest"]}'`
    }
  };
}
