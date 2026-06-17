import type { SkillDefinition } from "@/types/skill";
import { SoftCard } from "@/components/shared";
import { SkillExecutionModeBadge } from "./SkillExecutionModeBadge";

export function SkillPreviewCard({ skill }: { skill: SkillDefinition }) {
  return (
    <SoftCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-pharos-ink">{skill.name}</h3>
          <p className="mt-2 text-sm leading-6 text-pharos-muted">{skill.description}</p>
        </div>
        <SkillExecutionModeBadge mode={skill.mode} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-pharos-muted">Risk level</dt>
          <dd className="font-medium capitalize text-pharos-ink">{skill.riskLevel}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Required inputs</dt>
          <dd className="font-medium text-pharos-ink">{skill.requiredInputs.length}</dd>
        </div>
      </dl>
    </SoftCard>
  );
}
