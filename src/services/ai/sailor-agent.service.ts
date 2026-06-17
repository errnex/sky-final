import type {
  SailorAgentAttempt,
  SailorAgentMessage,
  SailorAgentProviderId,
  SailorAgentProviderSummary,
  SailorAgentResponse
} from "@/types/agent";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type AgentInput = {
  messages: SailorAgentMessage[];
  providerOrder?: string[];
  temperature?: number;
  maxTokens?: number;
};

type ProviderBase = {
  id: SailorAgentProviderId;
  name: string;
  envKeys: string[];
  modelEnv: string;
  defaultModel: string;
  freeFriendly?: boolean;
};

type OpenAiCompatibleProvider = ProviderBase & {
  kind: "openai-compatible";
  endpointEnv?: string;
  defaultEndpoint: string;
  extraHeaders?: () => Record<string, string>;
};

type GeminiProvider = ProviderBase & {
  kind: "gemini";
};

type AnthropicProvider = ProviderBase & {
  kind: "anthropic";
};

type CohereProvider = ProviderBase & {
  kind: "cohere";
};

type Provider = OpenAiCompatibleProvider | GeminiProvider | AnthropicProvider | CohereProvider;

const SYSTEM_PROMPT = [
  "You are Sailor Agent inside the Sailor Pharos Action Agent dashboard.",
  "Answer clearly and helpfully in the user's language.",
  "For Web3 actions, never claim a transaction was sent unless the wallet or chain data proves it.",
  "Do not ask for private keys. Tell users to confirm write actions only inside their wallet.",
  "If live data is missing, say what needs to be connected or configured."
].join("\n");

const PROVIDERS: Provider[] = [
  {
    id: "gemini",
    name: "Gemini",
    kind: "gemini",
    envKeys: ["GEMINI_API_KEY"],
    modelEnv: "GEMINI_MODEL",
    defaultModel: "gemini-1.5-flash",
    freeFriendly: true
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    kind: "openai-compatible",
    envKeys: ["OPENROUTER_API_KEY"],
    modelEnv: "OPENROUTER_MODEL",
    defaultModel: "openrouter/auto",
    defaultEndpoint: "https://openrouter.ai/api/v1/chat/completions",
    freeFriendly: true,
    extraHeaders: () => ({
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "Sailor Pharos Action Agent"
    })
  },
  {
    id: "openai",
    name: "OpenAI",
    kind: "openai-compatible",
    envKeys: ["OPENAI_API_KEY"],
    modelEnv: "OPENAI_MODEL",
    defaultModel: "gpt-4o-mini",
    endpointEnv: "OPENAI_BASE_URL",
    defaultEndpoint: "https://api.openai.com/v1/chat/completions"
  },
  {
    id: "anthropic",
    name: "Claude / Anthropic",
    kind: "anthropic",
    envKeys: ["ANTHROPIC_API_KEY", "CLAUDE_API_KEY"],
    modelEnv: "ANTHROPIC_MODEL",
    defaultModel: "claude-3-5-haiku-latest"
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    kind: "openai-compatible",
    envKeys: ["DEEPSEEK_API_KEY"],
    modelEnv: "DEEPSEEK_MODEL",
    defaultModel: "deepseek-chat",
    defaultEndpoint: "https://api.deepseek.com/chat/completions",
    freeFriendly: true
  },
  {
    id: "qwen",
    name: "Qwen",
    kind: "openai-compatible",
    envKeys: ["QWEN_API_KEY", "DASHSCOPE_API_KEY"],
    modelEnv: "QWEN_MODEL",
    defaultModel: "qwen-plus",
    endpointEnv: "QWEN_BASE_URL",
    defaultEndpoint: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "groq",
    name: "Groq",
    kind: "openai-compatible",
    envKeys: ["GROQ_API_KEY"],
    modelEnv: "GROQ_MODEL",
    defaultModel: "llama-3.1-8b-instant",
    defaultEndpoint: "https://api.groq.com/openai/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "mistral",
    name: "Mistral",
    kind: "openai-compatible",
    envKeys: ["MISTRAL_API_KEY"],
    modelEnv: "MISTRAL_MODEL",
    defaultModel: "mistral-small-latest",
    defaultEndpoint: "https://api.mistral.ai/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "together",
    name: "Together AI",
    kind: "openai-compatible",
    envKeys: ["TOGETHER_API_KEY"],
    modelEnv: "TOGETHER_MODEL",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
    defaultEndpoint: "https://api.together.xyz/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "cohere",
    name: "Cohere",
    kind: "cohere",
    envKeys: ["COHERE_API_KEY"],
    modelEnv: "COHERE_MODEL",
    defaultModel: "command-r7b-12-2024",
    freeFriendly: true
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    kind: "openai-compatible",
    envKeys: ["HUGGINGFACE_API_KEY", "HF_TOKEN"],
    modelEnv: "HUGGINGFACE_MODEL",
    defaultModel: "meta-llama/Llama-3.1-8B-Instruct",
    endpointEnv: "HUGGINGFACE_BASE_URL",
    defaultEndpoint: "https://router.huggingface.co/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "cerebras",
    name: "Cerebras",
    kind: "openai-compatible",
    envKeys: ["CEREBRAS_API_KEY"],
    modelEnv: "CEREBRAS_MODEL",
    defaultModel: "llama3.1-8b",
    defaultEndpoint: "https://api.cerebras.ai/v1/chat/completions",
    freeFriendly: true
  },
  {
    id: "custom",
    name: "Custom OpenAI-compatible",
    kind: "openai-compatible",
    envKeys: ["CUSTOM_OPENAI_API_KEY"],
    modelEnv: "CUSTOM_OPENAI_MODEL",
    defaultModel: "",
    endpointEnv: "CUSTOM_OPENAI_BASE_URL",
    defaultEndpoint: ""
  }
];

function readEnv(keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }
  return undefined;
}

function getModel(provider: Provider) {
  return process.env[provider.modelEnv]?.trim() || provider.defaultModel;
}

function getEndpoint(provider: OpenAiCompatibleProvider) {
  return (provider.endpointEnv ? process.env[provider.endpointEnv]?.trim() : undefined) || provider.defaultEndpoint;
}

function getProviderSummary(provider: Provider): SailorAgentProviderSummary {
  const model = getModel(provider);
  const configured =
    Boolean(readEnv(provider.envKeys)) &&
    (provider.kind !== "openai-compatible" || Boolean(getEndpoint(provider))) &&
    Boolean(model);

  return {
    id: provider.id,
    name: provider.name,
    model: model || undefined,
    configured,
    freeFriendly: provider.freeFriendly
  };
}

export function getSailorAgentProviderSummaries() {
  return PROVIDERS.map(getProviderSummary);
}

function normalizeMessages(messages: SailorAgentMessage[]): ChatMessage[] {
  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages.map((message) => ({
      role: message.role,
      content: message.content
    }))
  ];
}

async function readError(response: Response) {
  const text = await response.text();
  return `${response.status} ${response.statusText}${text ? ` - ${text.slice(0, 280)}` : ""}`;
}

function parseOpenAiText(payload: unknown) {
  const data = payload as {
    choices?: { message?: { content?: string }; text?: string }[];
    output_text?: string;
  };
  return data.choices?.[0]?.message?.content?.trim() || data.choices?.[0]?.text?.trim() || data.output_text?.trim();
}

async function callOpenAiCompatible(provider: OpenAiCompatibleProvider, messages: ChatMessage[], input: AgentInput) {
  const apiKey = readEnv(provider.envKeys);
  const model = getModel(provider);
  const endpoint = getEndpoint(provider);
  if (!apiKey || !model || !endpoint) throw new Error("Provider is not configured.");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(provider.extraHeaders?.() ?? {})
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: input.temperature ?? 0.3,
      max_tokens: input.maxTokens ?? 900
    }),
    signal: AbortSignal.timeout(30_000)
  });

  if (!response.ok) throw new Error(await readError(response));
  const text = parseOpenAiText(await response.json());
  if (!text) throw new Error("Provider returned an empty response.");
  return text;
}

async function callGemini(provider: GeminiProvider, messages: ChatMessage[], input: AgentInput) {
  const apiKey = readEnv(provider.envKeys);
  const model = getModel(provider);
  if (!apiKey || !model) throw new Error("Provider is not configured.");

  const prompt = messages.map((message) => `${message.role.toUpperCase()}:\n${message.content}`).join("\n\n");
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: input.temperature ?? 0.3,
          maxOutputTokens: input.maxTokens ?? 900
        }
      }),
      signal: AbortSignal.timeout(30_000)
    }
  );

  if (!response.ok) throw new Error(await readError(response));
  const payload = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) throw new Error("Provider returned an empty response.");
  return text;
}

async function callAnthropic(provider: AnthropicProvider, messages: ChatMessage[], input: AgentInput) {
  const apiKey = readEnv(provider.envKeys);
  const model = getModel(provider);
  if (!apiKey || !model) throw new Error("Provider is not configured.");

  const system = messages.find((message) => message.role === "system")?.content ?? SYSTEM_PROMPT;
  const chatMessages = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({ role: message.role, content: message.content }));

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      system,
      messages: chatMessages,
      temperature: input.temperature ?? 0.3,
      max_tokens: input.maxTokens ?? 900
    }),
    signal: AbortSignal.timeout(30_000)
  });

  if (!response.ok) throw new Error(await readError(response));
  const payload = (await response.json()) as { content?: { type?: string; text?: string }[] };
  const text = payload.content?.find((part) => part.type === "text")?.text?.trim();
  if (!text) throw new Error("Provider returned an empty response.");
  return text;
}

async function callCohere(provider: CohereProvider, messages: ChatMessage[], input: AgentInput) {
  const apiKey = readEnv(provider.envKeys);
  const model = getModel(provider);
  if (!apiKey || !model) throw new Error("Provider is not configured.");

  const response = await fetch("https://api.cohere.com/v2/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: input.temperature ?? 0.3,
      max_tokens: input.maxTokens ?? 900
    }),
    signal: AbortSignal.timeout(30_000)
  });

  if (!response.ok) throw new Error(await readError(response));
  const payload = (await response.json()) as { message?: { content?: { type?: string; text?: string }[] } };
  const text = payload.message?.content?.find((part) => part.type === "text")?.text?.trim();
  if (!text) throw new Error("Provider returned an empty response.");
  return text;
}

async function callProvider(provider: Provider, messages: ChatMessage[], input: AgentInput) {
  if (provider.kind === "openai-compatible") return callOpenAiCompatible(provider, messages, input);
  if (provider.kind === "gemini") return callGemini(provider, messages, input);
  if (provider.kind === "anthropic") return callAnthropic(provider, messages, input);
  return callCohere(provider, messages, input);
}

function orderedProviders(providerOrder?: string[]) {
  const order = providerOrder?.length
    ? providerOrder
    : (process.env.SAILOR_AGENT_PROVIDER_ORDER?.split(",").map((item) => item.trim()).filter(Boolean) ?? []);

  if (!order.length) return PROVIDERS;

  const byId = new Map(PROVIDERS.map((provider) => [provider.id, provider]));
  const selected = order.map((id) => byId.get(id as SailorAgentProviderId)).filter((item): item is Provider => Boolean(item));
  const rest = PROVIDERS.filter((provider) => !selected.some((item) => item.id === provider.id));
  return [...selected, ...rest];
}

export async function runSailorAgent(input: AgentInput): Promise<SailorAgentResponse> {
  const messages = normalizeMessages(input.messages);
  const attempts: SailorAgentAttempt[] = [];

  for (const provider of orderedProviders(input.providerOrder)) {
    const summary = getProviderSummary(provider);
    if (!summary.configured) {
      attempts.push({
        provider: provider.name,
        model: summary.model,
        status: "skipped",
        error: "Missing API key, model, or endpoint."
      });
      continue;
    }

    try {
      const content = await callProvider(provider, messages, input);
      attempts.push({ provider: provider.name, model: summary.model, status: "success" });
      return {
        content,
        provider: summary,
        attempts,
        configuredProviders: getSailorAgentProviderSummaries()
      };
    } catch (error) {
      attempts.push({
        provider: provider.name,
        model: summary.model,
        status: "failed",
        error: error instanceof Error ? error.message : "Provider failed."
      });
    }
  }

  return {
    content:
      "Sailor Agent is ready, but no AI provider is configured yet. Add at least one API key in .env.local, for example GEMINI_API_KEY, OPENROUTER_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, DEEPSEEK_API_KEY, QWEN_API_KEY, GROQ_API_KEY, or CUSTOM_OPENAI_API_KEY.",
    provider: {
      id: "local-fallback",
      name: "Local fallback",
      configured: true
    },
    attempts,
    configuredProviders: getSailorAgentProviderSummaries()
  };
}
