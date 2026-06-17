import type { BatchPreview } from "@/types/batch-payment";
import { Badge, SoftCard } from "@/components/shared";

export function BatchValidationResult({ preview }: { preview?: BatchPreview }) {
  if (!preview) return null;

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Validation result</h3>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-pharos-muted">Total</dt>
          <dd className="mt-1 font-semibold text-pharos-ink">{preview.totalRecipients}</dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Valid</dt>
          <dd className="mt-1"><Badge tone="green">{preview.validRecipients.length}</Badge></dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Invalid</dt>
          <dd className="mt-1"><Badge tone={preview.invalidRecipients.length ? "red" : "gray"}>{preview.invalidRecipients.length}</Badge></dd>
        </div>
        <div>
          <dt className="text-pharos-muted">Duplicate</dt>
          <dd className="mt-1"><Badge tone={preview.duplicateRecipients.length ? "amber" : "gray"}>{preview.duplicateRecipients.length}</Badge></dd>
        </div>
      </div>
    </SoftCard>
  );
}
