import type { Address, Hex } from "viem";
import type { TokenLaunchConfig } from "@/types/token-launch";
import { generateERC20Source } from "../contracts/erc20-generator.service";
import { buildDeploymentPreview } from "../blockchain/deployment.service";

export const tokenLaunchService = {
  generateSource: (config: TokenLaunchConfig) => generateERC20Source(config),
  deploymentPreview: (input: { from: Address; bytecode: Hex }) => buildDeploymentPreview(input)
};
