import { cn } from "@/utils/cn";

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const variants = {
    primary: "bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-button hover:from-teal-600 hover:to-sky-600",
    secondary:
      "border border-pharos-line bg-white/90 text-pharos-ink hover:border-teal-200 hover:bg-teal-50 dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50 dark:hover:bg-slate-800",
    danger: "bg-rose-600 text-white shadow-soft hover:bg-rose-700"
  };

  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-500 disabled:shadow-none disabled:hover:bg-gray-200",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
}
