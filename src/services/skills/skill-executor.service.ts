import type { Address, Hash, Hex } from "viem";
import { formatBigInt } from "@/utils/format";
import { normalizeAddress } from "@/utils/validation";
import { parseAbiJson } from "../blockchain/contract.service";
import { pharosSkillEngine } from "../pharos/pharos-skill-engine.service";

export async function executeSkill(skillId: string, inputs: Record<string, string>) {
  switch (skillId) {
    case "check-balance": {
      const address = normalizeAddress(inputs.address);
      if (!address) throw new Error("Invalid wallet address.");
      const balance = await pharosSkillEngine.checkBalance(address);
      return { balance: `${formatBigInt(balance)} PROS` };
    }
    case "check-transaction-status": {
      return pharosSkillEngine.checkTransactionStatus(inputs.hash as Hash);
    }
    case "read-contract": {
      const address = normalizeAddress(inputs.address);
      if (!address) throw new Error("Invalid contract address.");
      const abi = parseAbiJson(inputs.abi);
      const args = inputs.args ? JSON.parse(inputs.args) : [];
      return pharosSkillEngine.readContract({
        address,
        abi,
        functionName: inputs.functionName,
        args
      });
    }
    case "estimate-gas": {
      const from = normalizeAddress(inputs.from);
      if (!from) throw new Error("Invalid from address.");
      return pharosSkillEngine.estimateGas({ from, bytecode: inputs.bytecode as Hex });
    }
    case "send-transaction": {
      const from = normalizeAddress(inputs.from);
      const recipient = normalizeAddress(inputs.recipient);
      if (!from || !recipient) throw new Error("Invalid address.");
      return pharosSkillEngine.sendTransactionPreview({
        from,
        intent: {
          assetType: "native",
          recipient,
          amount: inputs.amount
        }
      });
    }
    case "quick-deploy-erc20": {
      return pharosSkillEngine.quickDeployERC20({
        name: inputs.name,
        symbol: inputs.symbol,
        initialSupply: inputs.initialSupply,
        decimals: 18,
        mintable: true,
        burnable: true,
        ownable: true,
        pausable: false
      });
    }
    case "contract-script-generator": {
      const address = normalizeAddress(inputs.address);
      if (!address) throw new Error("Invalid contract address.");
      return pharosSkillEngine.generateContractScript({
        address,
        abiText: inputs.abiText,
        functionName: inputs.functionName,
        parameters: inputs.parameters || "[]"
      });
    }
    default:
      throw new Error("Unsupported skill.");
  }
}
