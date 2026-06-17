import { SoftCard } from "@/components/shared";

export function AIScriptExplanation({ explanation }: { explanation?: string }) {
  if (!explanation) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">AI script explanation</h3>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-pharos-muted">{explanation}</p>
    </SoftCard>
  );
}
