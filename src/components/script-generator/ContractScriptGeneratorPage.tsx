"use client";

import { useState } from "react";
import { Button, ErrorState, PageHeader, ReadOnlyBadge, SoftCard, WarningBox } from "@/components/shared";
import { GeneratedScriptTabs } from "./GeneratedScriptTabs";
import { AIScriptExplanation } from "./AIScriptExplanation";
import { ScriptInputForm, type ScriptInputState } from "./ScriptInputForm";

const defaultInput: ScriptInputState = {
  address: "",
  abiText: "",
  functionName: "",
  parameters: "[]"
};

type ScriptResult = {
  scripts: Record<string, string>;
  safetyNote: string;
  explanation: string;
  mode: string;
};

export function ContractScriptGeneratorPage() {
  const [input, setInput] = useState(defaultInput);
  const [result, setResult] = useState<ScriptResult>();
  const [aiExplanation, setAiExplanation] = useState<string>();
  const [error, setError] = useState<string>();
  const [isGenerating, setIsGenerating] = useState(false);

  async function generate() {
    setIsGenerating(true);
    setError(undefined);
    setResult(undefined);
    setAiExplanation(undefined);
    try {
      const response = await fetch("/api/script/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);
      setResult(payload.data);

      const aiResponse = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "explain_script",
          input: payload.data
        })
      });
      const aiPayload = await aiResponse.json();
      if (aiPayload.ok) setAiExplanation(aiPayload.data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Script generation failed.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Contract Script Generator"
        description="Generate contract interaction snippets for Pharos without executing them."
        right={<ReadOnlyBadge />}
      />
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <SoftCard className="space-y-4">
            <ScriptInputForm value={input} onChange={setInput} />
            <Button type="button" onClick={generate} disabled={isGenerating}>
              {isGenerating ? "Generating..." : "Generate scripts"}
            </Button>
          </SoftCard>
          <WarningBox>
            Generated code is developer tooling only. It is not executed by this app and should be reviewed before use.
          </WarningBox>
          {error ? <ErrorState message={error} /> : null}
        </div>
        <div className="space-y-6">
          <GeneratedScriptTabs result={result} />
          <AIScriptExplanation explanation={aiExplanation} />
        </div>
      </div>
    </div>
  );
}
