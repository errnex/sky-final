import { cn } from "@/utils/cn";

export function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-semibold text-pharos-ink dark:text-teal-50">{children}</label>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-md border border-pharos-line bg-white/95 px-3 py-2.5 text-sm text-pharos-ink outline-none transition placeholder:text-slate-400 focus:border-pharos-accent focus:ring-2 focus:ring-teal-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50 dark:placeholder:text-teal-50/35",
        props.className
      )}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-md border border-pharos-line bg-white/95 px-3 py-2.5 text-sm text-pharos-ink outline-none transition placeholder:text-slate-400 focus:border-pharos-accent focus:ring-2 focus:ring-teal-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50 dark:placeholder:text-teal-50/35",
        props.className
      )}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full rounded-md border border-pharos-line bg-white/95 px-3 py-2.5 text-sm text-pharos-ink outline-none transition focus:border-pharos-accent focus:ring-2 focus:ring-teal-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50",
        props.className
      )}
    />
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
