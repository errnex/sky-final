import { AlertTriangle } from "lucide-react";

export function WarningBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50/90 p-4 text-sm leading-6 text-amber-900 shadow-soft dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>{children}</div>
      </div>
    </div>
  );
}
