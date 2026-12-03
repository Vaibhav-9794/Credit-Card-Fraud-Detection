"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BellRing, CheckCircle2, Menu, Search, ShieldAlert, Sparkles } from "lucide-react";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { SeverityBadge, formatCurrency } from "@/lib/formatters";

export function Navbar({
  title,
  subtitle,
  actions,
  onOpenMobileMenu,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onOpenMobileMenu: () => void;
}) {
  const { alerts, updateAlertStatus } = useCreditGuard();
  const { showToast } = useToast();
  const router = useRouter();

  const [quickQuery, setQuickQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const openAlerts = alerts.filter((a) => a.status === "Open" || a.status === "Under Review");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    router.push(q ? `/transactions?search=${encodeURIComponent(q)}` : "/transactions");
  };

  const quickReview = (id: string) => {
    updateAlertStatus(id, "Reviewed");
    showToast({ type: "success", title: `Alert ${id} marked Reviewed` });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">{title}</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                <Sparkles className="h-3 w-3" />
                Demo Prototype
              </span>
            </div>
            {subtitle && <p className="text-xs text-slate-400 sm:text-sm">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <form onSubmit={handleQuickSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Jump to transaction..."
              className="w-48 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:w-56 focus:border-sky-400/60"
            />
          </form>

          {actions}

          {/* Interactive Notification Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              aria-label="Toggle fraud alert notifications"
            >
              <BellRing className="h-4 w-4" />
              {openAlerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                  {openAlerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="glass-card absolute right-0 mt-2 w-80 p-3.5 shadow-2xl z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs font-semibold text-white">
                    Active Alerts ({openAlerts.length})
                  </span>
                  <Link
                    href="/alerts"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-medium text-sky-400 hover:text-sky-300"
                  >
                    Open Queue →
                  </Link>
                </div>

                <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto">
                  {openAlerts.slice(0, 4).map((a) => (
                    <div key={a.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <SeverityBadge severity={a.severity} />
                        <span className="font-mono text-[11px] text-slate-300">{formatCurrency(a.amount)}</span>
                      </div>
                      <p className="mt-1.5 font-medium text-slate-100 truncate">{a.merchant}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-[10px] text-slate-400">{a.transactionId}</span>
                        <button
                          type="button"
                          onClick={() => quickReview(a.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Review
                        </button>
                      </div>
                    </div>
                  ))}
                  {openAlerts.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">All alerts have been reviewed.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <Link href="/fraud-detection" className="btn-primary text-xs sm:text-sm">
            <ShieldAlert className="h-4 w-4" />
            <span className="hidden sm:inline">Analyze Transaction</span>
            <span className="sm:hidden">Analyze</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
