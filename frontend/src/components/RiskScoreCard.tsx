"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Download, ShieldAlert, ShieldCheck } from "lucide-react";
import type { FraudSimulationResult } from "@/lib/types";
import { PredictionBadge, StatusBadge } from "@/lib/formatters";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export function RiskScoreCard({
  result,
  isLoading,
}: {
  result: FraudSimulationResult | null;
  isLoading: boolean;
}) {
  const downloadSimulatedReport = () => {
    if (!result) return;
    const payload = {
      disclaimer: "DEMO / SIMULATED FRONTEND RESULT — Not an actual ML model prediction.",
      generated_at: new Date().toISOString(),
      ...result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.transaction.id}-simulated-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="glass-card flex min-h-[450px] items-center justify-center p-6">
        <LoadingSpinner size="lg" label="Running simulated transaction risk evaluation (Demo)..." />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="glass-card flex min-h-[450px] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-white">Simulated Result Preview</h3>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
          Fill out the transaction parameters or select a preset, then click{" "}
          <strong className="text-slate-200">Analyze Transaction</strong> to view a simulated demo risk card.
        </p>
        <span className="mt-4 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-200">
          DEMO / SIMULATED OUTPUT ONLY
        </span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-200">
        <span>DEMO / SIMULATED RESULT (Frontend Mock Logic)</span>
        <span className="font-mono">{result.transaction.id}</span>
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <PredictionBadge prediction={result.prediction} />
          <StatusBadge status={result.transaction.status} />
        </div>
        <button onClick={downloadSimulatedReport} className="btn-secondary px-3 py-1.5 text-xs">
          <Download className="h-3.5 w-3.5" />
          Export JSON
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Risk Score</p>
          <p
            className={`mt-1 font-mono text-2xl font-bold ${
              result.riskScore >= 70
                ? "text-rose-400"
                : result.riskScore >= 35
                  ? "text-amber-400"
                  : "text-emerald-400"
            }`}
          >
            {result.riskScore}
            <span className="text-xs text-slate-500">/100</span>
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Probability</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">
            {Math.round(result.fraudProbability * 100)}%
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Risk Level</p>
          <p className="mt-1 text-lg font-bold text-sky-300">{result.riskLevel}</p>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex justify-between text-[11px] text-slate-400">
          <span>0 — Legitimate</span>
          <span>35 — Suspicious</span>
          <span>70+ — Fraudulent</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${result.riskScore}%` }}
            transition={{ duration: 0.55 }}
            className={`h-full rounded-full ${
              result.riskScore >= 70
                ? "bg-gradient-to-r from-orange-500 to-rose-500"
                : result.riskScore >= 35
                  ? "bg-gradient-to-r from-amber-400 to-orange-500"
                  : "bg-gradient-to-r from-emerald-400 to-sky-400"
            }`}
          />
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 ${
          result.prediction === "Fraudulent"
            ? "border-rose-500/30 bg-rose-500/10"
            : result.prediction === "Suspicious"
              ? "border-amber-500/30 bg-amber-500/10"
              : "border-emerald-500/30 bg-emerald-500/10"
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          {result.prediction === "Fraudulent" ? (
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          ) : result.prediction === "Suspicious" ? (
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          Recommended Action
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{result.recommendedAction}</p>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Simulated Risk Factors (Demo)
        </h4>
        <div className="mt-2.5 space-y-2">
          {result.reasons.map((r, i) => (
            <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100">{r.factor}</span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    r.impact === "high_risk"
                      ? "text-rose-400"
                      : r.impact === "moderate_risk"
                        ? "text-amber-300"
                        : "text-emerald-400"
                  }`}
                >
                  {r.deltaPercent >= 0 ? "+" : ""}
                  {r.deltaPercent}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{r.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
