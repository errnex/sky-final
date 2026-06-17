export type AIProviderName = "gemini";

export type AIRequest = {
  task:
    | "parse_transfer"
    | "explain_contract"
    | "explain_function"
    | "explain_transaction"
    | "explain_script"
    | "explain_deployment"
    | "explain_batch_risk"
    | "explain_error";
  input: unknown;
  system?: string;
};

export type AIResponse = {
  provider: AIProviderName;
  text: string;
  model?: string;
};
