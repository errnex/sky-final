"use client";

import { Field, Textarea } from "@/components/shared";

export function ABIInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field label="Optional ABI JSON">
      <Textarea
        rows={8}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder='[{"type":"function","name":"balanceOf","stateMutability":"view","inputs":[...],"outputs":[...]}]'
      />
    </Field>
  );
}
