"use client";

import type { SkillDefinition } from "@/types/skill";
import { Field, Input, Select, Textarea } from "@/components/shared";

export function SkillFormRenderer({
  skill,
  values,
  onChange
}: {
  skill: SkillDefinition;
  values: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
}) {
  return (
    <div className="grid gap-4">
      {skill.requiredInputs.map((input) => (
        <Field key={input.name} label={input.label}>
          {input.type === "textarea" ? (
            <Textarea
              rows={5}
              value={values[input.name] ?? ""}
              onChange={(event) => onChange({ ...values, [input.name]: event.target.value })}
              placeholder={input.placeholder}
            />
          ) : input.type === "select" ? (
            <Select value={values[input.name] ?? ""} onChange={(event) => onChange({ ...values, [input.name]: event.target.value })}>
              {input.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              type={input.type === "number" ? "number" : "text"}
              value={values[input.name] ?? ""}
              onChange={(event) => onChange({ ...values, [input.name]: event.target.value })}
              placeholder={input.placeholder}
            />
          )}
        </Field>
      ))}
    </div>
  );
}
