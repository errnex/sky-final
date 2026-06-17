import { CopyButton, SoftCard } from "@/components/shared";

export function SkillExecutionResult({ result, error }: { result?: string; error?: string }) {
  if (!result && !error) return null;

  return (
    <SoftCard>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-pharos-ink">Execution result</h3>
        {result ? <CopyButton value={result} /> : null}
      </div>
      {result ? <pre className="mt-4 max-h-[420px] overflow-auto rounded-md bg-gray-950 p-4 text-xs text-gray-50 pharos-scrollbar">{result}</pre> : null}
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    </SoftCard>
  );
}
