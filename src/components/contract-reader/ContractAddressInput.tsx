"use client";

import { Field, Input } from "@/components/shared";

export function ContractAddressInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field label="Contract address">
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="0x..." />
    </Field>
  );
}
