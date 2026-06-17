import type { SkillExecutionMode } from "@/types/skill";
import { Badge } from "@/components/shared";

export function SkillExecutionModeBadge({ mode }: { mode: SkillExecutionMode }) {
  if (mode === "write-action") return <Badge tone="amber">Write action</Badge>;
  if (mode === "generator") return <Badge tone="blue">Generator</Badge>;
  return <Badge tone="green">Read-only</Badge>;
}
