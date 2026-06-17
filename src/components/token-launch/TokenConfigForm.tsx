"use client";

import type { TokenLaunchConfig } from "@/types/token-launch";
import { Field, Input, Select } from "@/components/shared";

export function TokenConfigForm({
  config,
  onChange
}: {
  config: TokenLaunchConfig;
  onChange: (config: TokenLaunchConfig) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Token name">
        <Input value={config.name} onChange={(event) => onChange({ ...config, name: event.target.value })} placeholder="Sailor Token" />
      </Field>
      <Field label="Token symbol">
        <Input value={config.symbol} onChange={(event) => onChange({ ...config, symbol: event.target.value })} placeholder="SAIL" />
      </Field>
      <Field label="Initial supply">
        <Input
          value={config.initialSupply}
          onChange={(event) => onChange({ ...config, initialSupply: event.target.value })}
          inputMode="decimal"
          placeholder="1000000"
        />
      </Field>
      <Field label="Decimals">
        <Input
          type="number"
          value={config.decimals}
          min={0}
          max={18}
          onChange={(event) => onChange({ ...config, decimals: Number(event.target.value) })}
        />
      </Field>
      {[
        ["mintable", "Mintable"],
        ["burnable", "Burnable"],
        ["ownable", "Ownable"],
        ["pausable", "Pausable"]
      ].map(([key, label]) => (
        <Field key={key} label={label}>
          <Select
            value={String(config[key as keyof TokenLaunchConfig])}
            onChange={(event) => onChange({ ...config, [key]: event.target.value === "true" })}
          >
            <option value="true">True</option>
            <option value="false">False</option>
          </Select>
        </Field>
      ))}
    </div>
  );
}
