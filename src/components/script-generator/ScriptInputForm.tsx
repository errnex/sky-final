"use client";

import { Field, Input, Textarea } from "@/components/shared";
import { ABIInput } from "./ABIInput";
import { FunctionSelector } from "./FunctionSelector";

export type ScriptInputState = {
  address: string;
  abiText: string;
  functionName: string;
  parameters: string;
};

export function ScriptInputForm({
  value,
  onChange
}: {
  value: ScriptInputState;
  onChange: (value: ScriptInputState) => void;
}) {
  return (
    <div className="grid gap-4">
      <Field label="Contract address">
        <Input value={value.address} onChange={(event) => onChange({ ...value, address: event.target.value })} placeholder="0x..." />
      </Field>
      <ABIInput value={value.abiText} onChange={(abiText) => onChange({ ...value, abiText })} />
      <FunctionSelector abiText={value.abiText} value={value.functionName} onChange={(functionName) => onChange({ ...value, functionName })} />
      <Field label="Parameters JSON array">
        <Textarea rows={3} value={value.parameters} onChange={(event) => onChange({ ...value, parameters: event.target.value })} placeholder="[]" />
      </Field>
    </div>
  );
}
