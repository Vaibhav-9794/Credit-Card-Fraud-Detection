"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BellRing,
  LayoutDashboard,
  ListOrdered,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useCreditGuard } from "@/components/creditguard-context";
import { cn } from "@/lib/formatters";

export const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/fraud-detection", label: "Fraud Detection", icon: Sparkles },
  { href: "/transactions", label: "Transactions", icon: ListOrdered },
  { href: "/alerts", label: "Fraud Alerts", icon: BellRing },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { alerts, settings } = useCreditGuard();
  const openAlertsCount = alerts.filter((a) => a.status === "Open" || a.status === "Under Review").length;

  const initials = settings.profile.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const inner = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link href="/dashboard" onClick={onCloseMobile} className="flex items-center gap-3 px-2 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 shadow-glow">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">CreditGuard AI</p>
            <p className="text-[11px] font-medium text-sky-400">Fraud Defense Suite</p>
          </div>
        </Link>

        <div className="mt-6 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || (pathname === "/" && item.href === "/dashboard");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  "group flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "border-violet-400/35 bg-gradient-to-r from-violet-600/25 to-sky-500/15 text-white shadow-glow"
                    : "border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      active ? "text-sky-400" : "text-slate-400 group-hover:text-slate-200"
                    )}
                  />
                  {item.label}
                </span>
                {item.href === "/alerts" && openAlertsCount > 0 && (
                  <span className="rounded-full border border-rose-500/30 bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
                    {openAlertsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <Activity className="h-3.5 w-3.5 text-amber-300" />
            Frontend Demo Mode
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
            Interactive UI running on local React state &amp; simulated mock data.
          </p>
        </div>

        <Link
          href="/settings"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.06]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-violet-500/30 to-sky-500/30 text-xs font-bold text-white">
            {initials || "CG"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-100">{settings.profile.fullName}</p>
            <p className="truncate text-[11px] text-slate-400">{settings.profile.role}</p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 z-20 hidden h-screen w-64 shrink-0 border-r border-white/10 bg-navy-900/75 backdrop-blur-xl lg:block">
        {inner}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-72 border-r border-white/10 bg-navy-900">
            <button
              onClick={onCloseMobile}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            {inner}
          </div>
        </div>
      )}
    </>
  );
}
