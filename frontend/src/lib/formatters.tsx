import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function maskLocationText(location: string, masked: boolean): string {
  if (!masked || !location) return location;
  const parts = location.split(",").map((p) => p.trim());
  if (parts.length <= 1) {
    return location.length > 3 ? `${location.slice(0, 2)}••••` : "••••";
  }
  const countryOrLast = parts[parts.length - 1];
  const cityPrefix = parts[0].slice(0, 2);
  return `${cityPrefix}•••, ${countryOrLast}`;
}

export function PredictionBadge({ prediction }: { prediction: string }) {
  const styles: Record<string, string> = {
    Legitimate: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
    Suspicious: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    Fraudulent: "border-rose-500/30 bg-rose-500/15 text-rose-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[prediction] || "border-slate-500/30 bg-slate-500/15 text-slate-300"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          prediction === "Legitimate" && "bg-emerald-400",
          prediction === "Suspicious" && "bg-amber-400",
          prediction === "Fraudulent" && "bg-rose-400 animate-pulse"
        )}
      />
      {prediction}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const styles: Record<string, string> = {
    Critical: "border-rose-500/40 bg-rose-500/20 text-rose-200",
    High: "border-orange-500/40 bg-orange-500/20 text-orange-200",
    Medium: "border-amber-500/40 bg-amber-500/20 text-amber-200",
    Low: "border-sky-500/40 bg-sky-500/20 text-sky-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[severity] || "border-slate-500/30 bg-slate-500/15 text-slate-300"
      )}
    >
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Approved: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    Reviewed: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    "Under Review": "border-sky-500/25 bg-sky-500/10 text-sky-300",
    Flagged: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    Open: "border-rose-500/25 bg-rose-500/10 text-rose-300",
    Blocked: "border-rose-500/30 bg-rose-500/20 text-rose-300",
    Dismissed: "border-slate-600/40 bg-slate-700/30 text-slate-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium",
        styles[status] || "border-slate-500/30 bg-slate-500/10 text-slate-300"
      )}
    >
      {status}
    </span>
  );
}

export function RiskScoreBar({ score }: { score: number }) {
  const barColor =
    score >= 70
      ? "from-rose-500 to-red-600"
      : score >= 35
        ? "from-amber-400 to-orange-500"
        : "from-emerald-400 to-teal-500";
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-800">
        <div
          className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", barColor)}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
      <span className="font-mono text-xs font-semibold text-slate-200">{score}</span>
    </div>
  );
}
