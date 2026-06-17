"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/utils/cn";

type ThemeMode = "light" | "dark";

function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
  window.localStorage.setItem("sailor-theme", mode);
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("sailor-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const nextMode = stored === "dark" || stored === "light" ? stored : preferred;
    setMode(nextMode);
    applyTheme(nextMode);
  }, []);

  function toggleMode() {
    const nextMode = mode === "dark" ? "light" : "dark";
    setMode(nextMode);
    applyTheme(nextMode);
  }

  return (
    <button
      aria-label="Toggle dark and light mode"
      className="inline-flex items-center gap-2 rounded-lg border border-pharos-line bg-white/90 px-3 py-2 text-sm font-semibold text-pharos-ink transition hover:border-teal-200 hover:bg-teal-50 dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50 dark:hover:bg-slate-800"
      onClick={toggleMode}
      type="button"
    >
      <span
        className={cn(
          "grid h-6 w-6 place-items-center rounded-full",
          mode === "dark" ? "bg-slate-800 text-sky-200" : "bg-amber-50 text-amber-600"
        )}
      >
        {mode === "dark" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
      {mode === "dark" ? "Dark" : "Light"}
    </button>
  );
}
