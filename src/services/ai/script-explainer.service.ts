import { generateAIResponse } from "./ai-gateway.service";

export async function explainScript(input: unknown) {
  return generateAIResponse({
    task: "explain_script",
    input
  });
}
