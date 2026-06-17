"use client";

import type { TransferIntent } from "@/types/transaction";
import { Field, Input, Select, Textarea } from "@/components/shared";

export function TransferForm({
  intent,
  onChange
}: {
  intent: TransferIntent;
  onChange: (intent: TransferIntent) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Asset type">
        <Select
          value={intent.assetType}
          onChange={(event) => onChange({ ...intent, assetType: event.target.value as TransferIntent["assetType"] })}
        >
          <option value="native">Native PROS</option>
          <option value="erc20">ERC20 Token</option>
        </Select>
      </Field>
      <Field label="Amount">
        <Input
          value={intent.amount}
          onChange={(event) => onChange({ ...intent, amount: event.target.value })}
          placeholder="0.01"
          inputMode="decimal"
        />
      </Field>
      <Field label="Recipient address">
        <Input
          value={intent.recipient}
          onChange={(event) => onChange({ ...intent, recipient: event.target.value as TransferIntent["recipient"] })}
          placeholder="0x..."
        />
      </Field>
      {intent.assetType === "erc20" ? (
        <Field label="Token contract address">
          <Input
            value={intent.tokenAddress ?? ""}
            onChange={(event) => onChange({ ...intent, tokenAddress: event.target.value as TransferIntent["tokenAddress"] })}
            placeholder="0x..."
          />
        </Field>
      ) : null}
      <div className="sm:col-span-2">
        <Field label="Optional note">
          <Textarea
            rows={2}
            value={intent.note ?? ""}
            onChange={(event) => onChange({ ...intent, note: event.target.value })}
            placeholder="Local note only. It is not written onchain."
          />
        </Field>
      </div>
    </div>
  );
}
