"use client";

import { useMemo, useState } from "react";
import { Button, ErrorState, PageHeader, SoftCard } from "@/components/shared";
import { skillRegistry } from "@/services/skills/skill-registry.service";
import { SkillExecutionResult } from "./SkillExecutionResult";
import { SkillFormRenderer } from "./SkillFormRenderer";
import { SkillPreviewCard } from "./SkillPreviewCard";
import { SkillSelector } from "./SkillSelector";
import { WriteActionWarning } from "./WriteActionWarning";

export function SkillPlaygroundPage() {
  const [selectedSkillId, setSelectedSkillId] = useState(skillRegistry[0]?.id ?? "");
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [isExecuting, setIsExecuting] = useState(false);

  const skill = useMemo(
    () => skillRegistry.find((item) => item.id === selectedSkillId) ?? skillRegistry[0],
    [selectedSkillId]
  );

  async function execute() {
    if (!skill) return;
    setIsExecuting(true);
    setError(undefined);
    setResult(undefined);
    try {
      const response = await fetch("/api/skill/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId: skill.id,
          inputs: values
        })
      });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);
      setResult(
        JSON.stringify(
          {
            skillId: skill.id,
            mode: skill.mode,
            generatedAt: new Date().toISOString(),
            output: payload.data
          },
          null,
          2
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Skill execution failed.");
    } finally {
      setIsExecuting(false);
    }
  }

  if (!skill) {
    return <ErrorState message="No skills are registered." />;
  }

  return (
    <div>
      <PageHeader
        title="Pharos Skill Playground"
        description="Run Pharos Skill Engine capabilities through a visual form. Real write actions are previewed first and never auto-sent."
      />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <SoftCard>
            <SkillSelector
              skills={skillRegistry}
              selectedSkillId={selectedSkillId}
              onChange={(id) => {
                setSelectedSkillId(id);
                setValues({});
                setResult(undefined);
                setError(undefined);
              }}
            />
          </SoftCard>
          {skill.mode === "write-action" ? <WriteActionWarning /> : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <SoftCard className="space-y-5 lg:sticky lg:top-28">
            <div>
              <h3 className="font-semibold text-pharos-ink">Skill input</h3>
              <p className="mt-1 text-sm leading-6 text-pharos-muted">
                Fill the required values for the selected skill, then execute or generate a preview.
              </p>
            </div>
            <SkillFormRenderer skill={skill} values={values} onChange={setValues} />
            <Button className="w-full sm:w-auto" type="button" onClick={execute} disabled={isExecuting}>
              {isExecuting ? "Executing..." : skill.mode === "write-action" ? "Generate preview" : "Execute skill"}
            </Button>
          </SoftCard>

          <div className="space-y-6">
            <SkillPreviewCard skill={skill} />
            <SkillExecutionResult result={result} error={error} />
          </div>
        </div>
      </div>
    </div>
  );
}
