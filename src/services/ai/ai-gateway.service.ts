import type { AIRequest } from "./ai-types";
import { runGemini } from "./gemini.provider";

export async function generateAIResponse(request: AIRequest) {
  return runGemini(request);
}
