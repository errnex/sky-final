import type { SkillDefinition } from "@/types/skill";

export const skillRegistry: SkillDefinition[] = [
  {
    id: "check-balance",
    name: "Check Balance",
    description: "Query native PROS balance from Pharos RPC.",
    mode: "read-only",
    riskLevel: "low",
    requiredInputs: [{ name: "address", label: "Wallet address", type: "text", required: true }]
  },
  {
    id: "check-transaction-status",
    name: "Check Transaction Status",
    description: "Read transaction receipt/status from Pharos RPC.",
    mode: "read-only",
    riskLevel: "low",
    requiredInputs: [{ name: "hash", label: "Transaction hash", type: "text", required: true }]
  },
  {
    id: "read-contract",
    name: "Read Contract",
    description: "Execute read-only contract calls with a supplied ABI.",
    mode: "read-only",
    riskLevel: "low",
    requiredInputs: [
      { name: "address", label: "Contract address", type: "text", required: true },
      { name: "abi", label: "ABI JSON", type: "textarea", required: true },
      { name: "functionName", label: "Function name", type: "text", required: true },
      { name: "args", label: "Arguments JSON array", type: "textarea", placeholder: "[]" }
    ]
  },
  {
    id: "estimate-gas",
    name: "Estimate Gas",
    description: "Estimate gas for deploy bytecode or prepared calls.",
    mode: "read-only",
    riskLevel: "low",
    requiredInputs: [
      { name: "from", label: "From address", type: "text", required: true },
      { name: "bytecode", label: "Deployment bytecode", type: "textarea", required: true }
    ]
  },
  {
    id: "send-transaction",
    name: "Send Transaction",
    description: "Prepare a real transfer preview. Sending must happen through wallet confirmation.",
    mode: "write-action",
    riskLevel: "high",
    requiredInputs: [
      { name: "from", label: "From address", type: "text", required: true },
      { name: "recipient", label: "Recipient address", type: "text", required: true },
      { name: "amount", label: "Amount", type: "number", required: true }
    ]
  },
  {
    id: "quick-deploy-erc20",
    name: "Quick Deploy ERC20",
    description: "Generate ERC20 source for client-side wallet deployment.",
    mode: "write-action",
    riskLevel: "high",
    requiredInputs: [
      { name: "name", label: "Token name", type: "text", required: true },
      { name: "symbol", label: "Token symbol", type: "text", required: true },
      { name: "initialSupply", label: "Initial supply", type: "number", required: true }
    ]
  },
  {
    id: "contract-script-generator",
    name: "Contract Script Generator",
    description: "Generate viem, ethers.js, web3.js, and curl examples.",
    mode: "generator",
    riskLevel: "medium",
    requiredInputs: [
      { name: "address", label: "Contract address", type: "text", required: true },
      { name: "abiText", label: "ABI JSON", type: "textarea", required: true },
      { name: "functionName", label: "Function name", type: "text", required: true },
      { name: "parameters", label: "Parameters JSON array", type: "textarea", placeholder: "[]" }
    ]
  }
];
