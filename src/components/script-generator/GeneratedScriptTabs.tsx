"use client";

import { useState } from "react";
import { CopyButton, SoftCard } from "@/components/shared";
import { cn } from "@/utils/cn";
import { DownloadScriptButton } from "./DownloadScriptButton";

type ScriptResult = {
  scripts: Record<string, string>;
  safetyNote: string;
  explanation: string;
  mode: string;
};

export function GeneratedScriptTabs({ result }: { result?: ScriptResult }) {
  const [active, setActive] = useState("viem");
  if (!result) return null;

  const keys = Object.keys(result.scripts);
  const activeKey = keys.includes(active) ? active : keys[0];
  const script = result.scripts[activeKey] ?? "";

  return (
    <SoftCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-pharos-ink">Generated scripts</h3>
          <p className="mt-2 text-sm text-pharos-muted">{result.safetyNote}</p>
        </div>
        <div className="flex gap-2">
          <CopyButton value={script} />
          <DownloadScriptButton filename={`pharos-${activeKey}-script.txt`} content={script} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium",
              key === activeKey ? "bg-blue-50 text-pharos-accent" : "bg-gray-100 text-gray-700"
            )}
          >
            {key}
          </button>
        ))}
      </div>
      <pre className="mt-4 max-h-[480px] overflow-auto rounded-md bg-gray-950 p-4 text-xs leading-5 text-gray-50 pharos-scrollbar">
        {script}
      </pre>
    </SoftCard>
  );
}
