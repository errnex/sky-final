"use client";

import { Field, Input, Select } from "@/components/shared";

function getFunctionNames(abiText: string) {
  try {
    const abi = JSON.parse(abiText) as { type?: string; name?: string }[];
    return abi.filter((item) => item.type === "function" && item.name).map((item) => item.name as string);
  } catch {
    return [];
  }
}

export function FunctionSelector({
  abiText,
  value,
  onChange
}: {
  abiText: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const names = getFunctionNames(abiText);

  if (!names.length) {
    return (
      <Field label="Function name">
        <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="functionName" />
      </Field>
    );
  }

  return (
    <Field label="Function name">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Select function</option>
        {names.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </Select>
    </Field>
  );
}
