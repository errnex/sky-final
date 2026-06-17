import { cn } from "@/utils/cn";

export function SoftCard({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-white/85 bg-white/88 p-5 shadow-panel backdrop-blur dark:border-white/10 dark:bg-slate-950/60",
        className
      )}
    >
      {children}
    </section>
  );
}
