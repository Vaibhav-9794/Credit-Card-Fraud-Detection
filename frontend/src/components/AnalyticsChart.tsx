"use client";

import React from "react";
import { ResponsiveContainer } from "recharts";

export const DARK_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "rgba(10, 15, 34, 0.96)",
  border: "1px solid rgba(255, 255, 255, 0.14)",
  borderRadius: "12px",
  color: "#F8FAFC",
  fontSize: "12px",
  boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
};

export function AnalyticsChart({
  title,
  subtitle,
  badge,
  heightClass = "h-64",
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  heightClass?: string;
  children: React.ReactElement;
  className?: string;
}) {
  return (
    <div className={`glass-card p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {badge && (
          <span className="shrink-0 rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-200">
            {badge}
          </span>
        )}
      </div>
      <div className={heightClass}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
