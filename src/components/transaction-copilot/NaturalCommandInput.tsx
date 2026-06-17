"use client";

import { Button, Field, Textarea } from "@/components/shared";

export function NaturalCommandInput({
  value,
  onChange,
  onParse
}: {
  value: string;
  onChange: (value: string) => void;
  onParse: () => void;
}) {
  return (
    <div className="space-y-3">
      <Field label="Natural language command">
        <Textarea
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Send 0.01 PROS to 0x..."
        />
      </Field>
      <Button type="button" variant="secondary" onClick={onParse} disabled={!value.trim()}>
        Parse command
      </Button>
    </div>
  );
}
