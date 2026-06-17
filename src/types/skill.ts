export type SkillExecutionMode = "read-only" | "write-action" | "generator";
export type SkillRiskLevel = "low" | "medium" | "high";

export type SkillDefinition = {
  id: string;
  name: string;
  description: string;
  mode: SkillExecutionMode;
  riskLevel: SkillRiskLevel;
  requiredInputs: {
    name: string;
    label: string;
    type: "text" | "textarea" | "number" | "select";
    placeholder?: string;
    options?: { label: string; value: string }[];
    required?: boolean;
  }[];
};

export type SkillExecutionResult = {
  skillId: string;
  mode: SkillExecutionMode;
  generatedAt: string;
  output?: unknown;
  error?: string;
};
