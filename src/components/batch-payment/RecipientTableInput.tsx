"use client";

import type { BatchRecipient } from "@/types/batch-payment";
import { Button, Input } from "@/components/shared";

export function RecipientTableInput({
  recipients,
  onChange
}: {
  recipients: BatchRecipient[];
  onChange: (recipients: BatchRecipient[]) => void;
}) {
  function updateRecipient(id: string, patch: Partial<BatchRecipient>) {
    onChange(recipients.map((recipient) => (recipient.id === id ? { ...recipient, ...patch } : recipient)));
  }

  function addRecipient() {
    onChange([...recipients, { id: crypto.randomUUID(), address: "", amount: "", label: "" }]);
  }

  function removeRecipient(id: string) {
    onChange(recipients.filter((recipient) => recipient.id !== id));
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pharos-scrollbar">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs uppercase text-pharos-muted">
            <tr>
              <th className="pb-2 pr-3">Recipient</th>
              <th className="pb-2 pr-3">Amount</th>
              <th className="pb-2 pr-3">Label</th>
              <th className="pb-2">Action</th>
            </tr>
          </thead>
          <tbody className="space-y-2">
            {recipients.map((recipient) => (
              <tr key={recipient.id}>
                <td className="pr-3 pb-2">
                  <Input value={recipient.address} onChange={(event) => updateRecipient(recipient.id, { address: event.target.value })} placeholder="0x..." />
                </td>
                <td className="pr-3 pb-2">
                  <Input value={recipient.amount} onChange={(event) => updateRecipient(recipient.id, { amount: event.target.value })} placeholder="0.01" />
                </td>
                <td className="pr-3 pb-2">
                  <Input value={recipient.label ?? ""} onChange={(event) => updateRecipient(recipient.id, { label: event.target.value })} placeholder="Optional" />
                </td>
                <td className="pb-2">
                  <Button type="button" variant="secondary" onClick={() => removeRecipient(recipient.id)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button type="button" variant="secondary" onClick={addRecipient}>
        Add recipient
      </Button>
    </div>
  );
}
