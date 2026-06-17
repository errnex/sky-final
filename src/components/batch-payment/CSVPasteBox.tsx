"use client";

import { Button, Field, Textarea } from "@/components/shared";

export function CSVPasteBox({
  value,
  onChange,
  onImport
}: {
  value: string;
  onChange: (value: string) => void;
  onImport: () => void;
}) {
  return (
    <div className="space-y-3">
      <Field label="CSV paste">
        <Textarea rows={5} value={value} onChange={(event) => onChange(event.target.value)} placeholder="address,amount,label" />
      </Field>
      <Button type="button" variant="secondary" onClick={onImport} disabled={!value.trim()}>
        Import CSV rows
      </Button>
    </div>
  );
}
