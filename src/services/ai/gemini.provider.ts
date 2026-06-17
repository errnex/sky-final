import type { AIRequest, AIResponse } from "./ai-types";

const DEFAULT_RESPONSE = "Not enough real-time data available to generate a reliable explanation.";

function buildPrompt(request: AIRequest) {
  return [
    request.system ??
      "You explain Web3 data clearly. Never invent transaction results, balances, owners, source code, or safety claims.",
    "If data is incomplete, answer exactly:",
    DEFAULT_RESPONSE,
    "Task:",
    request.task,
    "Input JSON:",
    JSON.stringify(request.input, null, 2)
  ].join("\n\n");
}

export async function runGemini(request: AIRequest): Promise<AIResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      provider: "gemini",
      text: DEFAULT_RESPONSE
    };
  }

  const model = "gemini-1.5-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(request) }]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 700
        }
      }),
      signal: AbortSignal.timeout(20_000)
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || DEFAULT_RESPONSE;

  return {
    provider: "gemini",
    model,
    text
  };
}
