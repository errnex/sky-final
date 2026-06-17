"use client";

import { ShieldCheck, Sparkles, Zap } from "lucide-react";
import type { SkillDefinition } from "@/types/skill";
import { cn } from "@/utils/cn";
import { SkillExecutionModeBadge } from "./SkillExecutionModeBadge";

const riskStyles = {
  low: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-200",
  medium: "bg-amber-50 text-amber-800 dark:bg-amber-300/10 dark:text-amber-200",
  high: "bg-red-50 text-red-700 dark:bg-red-300/10 dark:text-red-200"
};

function SkillIcon({ index }: { index: number }) {
  const icons = [ShieldCheck, Zap, Sparkles];
  const Icon = icons[index % icons.length];
  return <Icon className="h-4 w-4" />;
}

export function SkillSelector({
  skills,
  selectedSkillId,
  onChange
}: {
  skills: SkillDefinition[];
  selectedSkillId: string;
  onChange: (skillId: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm font-semibold text-pharos-ink">Skill</div>
        <p className="mt-1 text-xs leading-5 text-pharos-muted">Choose a Pharos capability to run from the visual form.</p>
      </div>
      <div className="grid max-h-[calc(100vh-230px)] gap-2 overflow-auto pr-1 pharos-scrollbar">
        {skills.map((skill, index) => {
          const active = skill.id === selectedSkillId;
          return (
            <button
              className={cn(
                "rounded-lg border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-200",
                active
                  ? "border-teal-200 bg-teal-50 shadow-soft dark:border-teal-300/30 dark:bg-teal-300/10"
                  : "border-pharos-line bg-white/90 hover:border-teal-100 hover:bg-white dark:border-white/10 dark:bg-slate-900/70 dark:hover:bg-slate-800"
              )}
              key={skill.id}
              onClick={() => onChange(skill.id)}
              type="button"
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                    active ? "bg-pharos-accent text-white" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-teal-100"
                  )}
                >
                  <SkillIcon index={index} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-pharos-ink">{skill.name}</span>
                  <span className="mt-2 flex flex-wrap gap-2">
                    <SkillExecutionModeBadge mode={skill.mode} />
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", riskStyles[skill.riskLevel])}>
                      {skill.riskLevel} risk
                    </span>
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
