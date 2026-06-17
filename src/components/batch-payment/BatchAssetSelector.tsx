"use client";

import type { BatchPaymentConfig } from "@/types/batch-payment";
import { Field, Input, Select } from "@/components/shared";

export function BatchAssetSelector({
  config,
  onChange
}: {
  config: BatchPaymentConfig;
  onChange: (config: BatchPaymentConfig) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Asset type">
        <Select value={config.assetType} onChange={(event) => onChange({ ...config, assetType: event.target.value as BatchPaymentConfig["assetType"] })}>
          <option value="native">Native PROS</option>
          <option value="erc20">ERC20 Token</option>
        </Select>
      </Field>
      {config.assetType === "erc20" ? (
        <>
          <Field label="Token contract address">
            <Input value={config.tokenAddress ?? ""} onChange={(event) => onChange({ ...config, tokenAddress: event.target.value as BatchPaymentConfig["tokenAddress"] })} placeholder="0x..." />
          </Field>
          <Field label="Token symbol">
            <Input value={config.tokenSymbol ?? ""} onChange={(event) => onChange({ ...config, tokenSymbol: event.target.value })} placeholder="TOKEN" />
          </Field>
          <Field label="Token decimals">
            <Input
              type="number"
              min={0}
              max={18}
              value={config.tokenDecimals ?? 18}
              onChange={(event) => onChange({ ...config, tokenDecimals: Number(event.target.value) })}
            />
          </Field>
        </>
      ) : null}
    </div>
  );
}
