import { cn } from "@/utils/cn";

export function Badge({
  children,
  tone = "gray"
}: {
  children: React.ReactNode;
  tone?: "gray" | "blue" | "green" | "amber" | "red";
}) {
  const tones = {
    gray: "border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-teal-50",
    blue: "border-blue-100 bg-blue-50 text-blue-700 dark:border-sky-300/20 dark:bg-sky-300/10 dark:text-sky-100",
    green: "border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-300/10 dark:text-emerald-100",
    amber: "border-amber-100 bg-amber-50 text-amber-800 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100",
    red: "border-red-100 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-300/10 dark:text-red-100"
  };

  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function RealTimeBadge() {
  return <Badge tone="green">Real-time RPC</Badge>;
}

export function WriteActionBadge() {
  return <Badge tone="amber">Write action</Badge>;
}

export function ReadOnlyBadge() {
  return <Badge tone="blue">Read-only</Badge>;
}
