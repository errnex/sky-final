import type { ContractAnalysis } from "@/types/contract";
import { generateAIResponse } from "./ai-gateway.service";

export async function explainContract(analysis: ContractAnalysis) {
  return generateAIResponse({
    task: "explain_contract",
    input: analysis
  });
}
