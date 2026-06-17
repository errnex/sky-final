import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { SoftCard } from "./SoftCard";

export function LoadingState({ label = "Loading real-time data..." }: { label?: string }) {
  return (
    <SoftCard className="flex items-center gap-3 text-sm text-pharos-muted">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </SoftCard>
  );
}

export function ErrorState({ title = "Something went wrong", message }: { title?: string; message: string }) {
  return (
    <SoftCard className="border-red-200 bg-red-50 text-red-900 dark:border-red-300/20 dark:bg-red-300/10 dark:text-red-100">
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <div className="font-medium">{title}</div>
          <p className="mt-1 text-sm leading-6">{message}</p>
        </div>
      </div>
    </SoftCard>
  );
}

export function EmptyState({ title = "No data yet", message }: { title?: string; message: string }) {
  return (
    <SoftCard className="text-center">
      <Inbox className="mx-auto h-8 w-8 text-gray-400 dark:text-teal-50/40" />
      <div className="mt-3 font-medium text-pharos-ink">{title}</div>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-pharos-muted">{message}</p>
    </SoftCard>
  );
}
