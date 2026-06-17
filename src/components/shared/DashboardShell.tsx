"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount, useDisconnect } from "wagmi";
import {
  Bot,
  FileCode2,
  History,
  LayoutDashboard,
  Library,
  MessageCircle,
  Rocket,
  Send
} from "lucide-react";
import { cn } from "@/utils/cn";
import { shortenAddress } from "@/utils/format";
import { PharosMarketWidget } from "./PharosMarketWidget";
import { ProtectedRoute } from "./ProtectedRoute";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { href: "/dashboard/sailor-agent", label: "Sailor Agent", icon: MessageCircle },
  { href: "/dashboard/transaction-copilot", label: "Transaction Copilot", icon: Send },
  { href: "/dashboard/contract-reader", label: "Smart Contract Reader", icon: Library },
  { href: "/dashboard/token-launch", label: "Token Launch Assistant", icon: Rocket },
  { href: "/dashboard/batch-payment", label: "Batch Payment / Airdrop", icon: LayoutDashboard },
  { href: "/dashboard/skill-playground", label: "Pharos Skill Playground", icon: Bot },
  { href: "/dashboard/script-generator", label: "Contract Script Generator", icon: FileCode2 },
  { href: "/dashboard/transactions", label: "Transaction History", icon: History }
];

function HeaderAccountControls() {
  const { address } = useAccount();
  const { disconnect } = useDisconnect();

  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {address ? (
        <div className="rounded-lg border border-teal-100 bg-teal-50/90 px-3 py-2 text-sm font-semibold text-teal-800 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-100">
          Welcome {shortenAddress(address)}
        </div>
      ) : null}
      <ThemeToggle />
      {address ? (
        <button
          className="rounded-lg border border-rose-100 bg-white/90 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-400/20 dark:bg-slate-900/80 dark:text-rose-200 dark:hover:bg-rose-950/40"
          onClick={() => disconnect()}
          type="button"
        >
          Disconnect
        </button>
      ) : null}
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-pharos-soft text-pharos-ink dark:bg-pharos-deep dark:text-teal-50">
        <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-white/80 bg-gradient-to-b from-white via-teal-50/80 to-sky-50/80 text-pharos-ink shadow-panel dark:border-white/10 dark:from-slate-950 dark:via-teal-950/80 dark:to-slate-900 lg:block">
          <div className="px-4 py-4">
            <PharosMarketWidget />
          </div>
          <nav className="space-y-1 px-3 pb-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition",
                    active
                      ? "bg-white text-pharos-deep shadow-soft dark:bg-teal-300 dark:text-slate-950"
                      : "text-slate-600 hover:bg-white/75 hover:text-pharos-accent dark:text-teal-50/70 dark:hover:bg-white/10 dark:hover:text-teal-50"
                  )}
                >
                  <Icon className={cn("h-4 w-4", active ? "text-pharos-accent dark:text-slate-950" : "text-slate-400 dark:text-teal-100/50")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="lg:pl-72">
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/85 shadow-soft backdrop-blur dark:border-white/10 dark:bg-slate-950/75">
            <div className="flex min-h-20 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-8">
              <div className="lg:hidden">
                <div className="font-semibold text-pharos-ink dark:text-teal-50">Pharos Market</div>
                <div className="mt-2 flex gap-2 overflow-x-auto pb-1 pharos-scrollbar">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold",
                        pathname === item.href
                          ? "border-teal-100 bg-teal-50 text-pharos-accent dark:border-teal-300/30 dark:bg-teal-300/15 dark:text-teal-100"
                          : "border-slate-200 bg-white text-gray-700 dark:border-white/10 dark:bg-slate-900 dark:text-teal-50/70"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="hidden lg:block">
                <div className="text-sm font-semibold text-pharos-ink dark:text-teal-50">Pharos Pacific Mainnet</div>
                <div className="mt-1 text-xs text-pharos-muted dark:text-teal-50/60">RPC actions are previewed before wallet signing</div>
              </div>
              <HeaderAccountControls />
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
