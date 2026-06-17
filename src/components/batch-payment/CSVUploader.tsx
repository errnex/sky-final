"use client";

import { Field, Input } from "@/components/shared";

export function CSVUploader({ onLoad }: { onLoad: (csv: string) => void }) {
  async function handleFile(file?: File) {
    if (!file) return;
    onLoad(await file.text());
  }

  return (
    <Field label="CSV upload">
      <Input type="file" accept=".csv,text/csv" onChange={(event) => handleFile(event.target.files?.[0])} />
    </Field>
  );
}
