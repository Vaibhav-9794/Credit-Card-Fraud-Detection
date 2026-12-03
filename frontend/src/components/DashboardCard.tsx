"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/formatters";

export function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  accent = "purple",
  delay = 0,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  accent?: "purple" | "blue" | "emerald" | "rose" | "amber";
  delay?: number;
}) {
  const accentRings: Record<string, string> = {
    purple: "from-violet-500/20 to-indigo-500/5 text-violet-300 border-violet-500/25",
    blue: "from-sky-500/20 to-blue-500/5 text-sky-300 border-sky-500/25",
    emerald: "from-emerald-500/20 to-teal-500/5 text-emerald-300 border-emerald-500/25",
    rose: "from-rose-500/20 to-red-500/5 text-rose-300 border-rose-500/25",
    amber: "from-amber-500/20 to-orange-500/5 text-amber-300 border-amber-500/25",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-card-hover p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-white">{value}</p>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
            {trend && (
              <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
                {trend}
              </span>
            )}
            {subtitle && <span className="truncate">{subtitle}</span>}
          </div>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br",
            accentRings[accent]
          )}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
