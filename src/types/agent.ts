export type SailorAgentRole = "user" | "assistant";

export type SailorAgentMessage = {
  role: SailorAgentRole;
  content: string;
};

export type SailorAgentProviderId =
  | "gemini"
  | "openai"
  | "anthropic"
  | "deepseek"
  | "qwen"
  | "openrouter"
  | "groq"
  | "mistral"
  | "together"
  | "cohere"
  | "huggingface"
  | "cerebras"
  | "custom";

export type SailorAgentProviderSummary = {
  id: SailorAgentProviderId | "local-fallback";
  name: string;
  model?: string;
  configured: boolean;
  freeFriendly?: boolean;
};

export type SailorAgentAttempt = {
  provider: string;
  model?: string;
  status: "skipped" | "failed" | "success";
  error?: string;
};

export type SailorAgentResponse = {
  content: string;
  provider: SailorAgentProviderSummary;
  attempts: SailorAgentAttempt[];
  configuredProviders: SailorAgentProviderSummary[];
};
