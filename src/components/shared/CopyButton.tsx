"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/utils/cn";

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-pharos-line bg-white px-3 py-2 text-sm font-medium text-pharos-ink hover:bg-gray-50",
        className
      )}
    >
      {copied ? <Check className="h-4 w-4 text-pharos-success" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
