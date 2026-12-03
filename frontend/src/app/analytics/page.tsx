"use client";

import React, { useMemo, useState } from "react";
import { Download, Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ShellLayout } from "@/components/ShellLayout";
import { AnalyticsChart, DARK_TOOLTIP_STYLE } from "@/components/AnalyticsChart";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { MOCK_DEMO_MODEL_METRICS, MOCK_TRENDS_BY_TIMEFRAME } from "@/data/mock-data";
import { formatCurrency } from "@/lib/formatters";

const RISK_COLORS: Record<string, string> = {
  Low: "#10B981",
  Medium: "#F59E0B",
  High: "#F97316",
  Critical: "#EF4444",
};

type MatrixCellKey = "tn" | "fp" | "fn" | "tp";

const MATRIX_EXPLANATIONS: Record<MatrixCellKey, { title: string; detail: string }> = {
  tn: {
    title: "True Negative (TN)",
    detail: "Legitimate transactions correctly approved without false friction.",
  },
  fp: {
    title: "False Positive (FP)",
    detail: "Legitimate transactions mistakenly flagged—reduces Precision.",
  },
  fn: {
    title: "False Negative (FN)",
    detail: "Fraudulent transactions missed—reduces Recall (Sensitivity).",
  },
  tp: {
    title: "True Positive (TP)",
    detail: "Fraudulent transactions successfully caught before settlement.",
  },
};

export default function AnalyticsPage() {
  const { transactions } = useCreditGuard();
  const { showToast } = useToast();
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("daily");
  const [activeCell, setActiveCell] = useState<MatrixCellKey>("tp");

  const trendData = useMemo(() => {
    const base = MOCK_TRENDS_BY_TIMEFRAME[timeframe];
    const simulated = transactions.filter((t) => t.isSimulatedEntry);
    if (simulated.length === 0) return base;

    return base.map((pt, idx, arr) => {
      if (idx !== arr.length - 1) return pt;
      const simSusp = simulated.filter((t) => t.prediction === "Suspicious").length;
      const simFraud = simulated.filter((t) => t.prediction === "Fraudulent").length;
      const simLegit = simulated.filter((t) => t.prediction === "Legitimate").length;
      const tot = pt.legitimate + pt.suspicious + pt.fraudulent + simLegit + simSusp + simFraud;
      const totalFraud = pt.fraudulent + simFraud;
      const totalFlagged = pt.fraudulent + pt.suspicious + simFraud + simSusp;
      return {
        ...pt,
        legitimate: pt.legitimate + simLegit,
        suspicious: pt.suspicious + simSusp,
        fraudulent: totalFraud,
        fraudRate: Number(((totalFraud / Math.max(1, tot)) * 100).toFixed(1)),
        detectionRate: Number(((totalFlagged / Math.max(1, tot)) * 100).toFixed(1)),
      };
    });
  }, [timeframe, transactions]);

  const { merchantAnalysis, riskDistribution, summaryStats } = useMemo(() => {
    const catMap: Record<string, { category: string; total: number; flagged: number; volume: number }> = {};
    transactions.forEach((tx) => {
      if (!catMap[tx.merchantCategory]) {
        catMap[tx.merchantCategory] = { category: tx.merchantCategory, total: 0, flagged: 0, volume: 0 };
      }
      catMap[tx.merchantCategory].total += 1;
      catMap[tx.merchantCategory].volume += tx.amount;
      if (tx.prediction !== "Legitimate") {
        catMap[tx.merchantCategory].flagged += 1;
      }
    });

    const merchantRows = Object.values(catMap)
      .map((c) => ({
        ...c,
        volume: Number(c.volume.toFixed(2)),
        fraudRate: Number(((c.flagged / Math.max(1, c.total)) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.volume - a.volume);

    const levels: Array<"Low" | "Medium" | "High" | "Critical"> = ["Low", "Medium", "High", "Critical"];
    const riskDist = levels.map((lvl) => ({
      level: lvl,
      count: transactions.filter((t) => t.riskLevel === lvl).length,
    }));

    const fraudCount = transactions.filter((t) => t.prediction === "Fraudulent").length;
    const avgRisk = transactions.length
      ? Math.round(transactions.reduce((acc, t) => acc + t.riskScore, 0) / transactions.length)
      : 0;

    return {
      merchantAnalysis: merchantRows,
      riskDistribution: riskDist,
      summaryStats: {
        fraudPct: transactions.length ? ((fraudCount / transactions.length) * 100).toFixed(1) : "0.0",
        avgRisk,
        highRiskMerchants: merchantRows.filter((m) => m.fraudRate >= 30).length,
      },
    };
  }, [transactions]);

  const downloadAnalyticsReport = () => {
    const payload = {
      generated_at: new Date().toISOString(),
      disclaimer: "DEMO / FRONTEND ANALYTICS EXPORT",
      timeframe,
      summaryStats,
      trendData,
      merchantAnalysis,
      riskDistribution,
      demoModelBenchmark: MOCK_DEMO_MODEL_METRICS,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creditguard-analytics-${timeframe}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: "success", title: "Analytics Report Exported" });
  };

  const cm = MOCK_DEMO_MODEL_METRICS.confusionMatrix;

  return (
    <ShellLayout
      title="Fraud Analytics & Demo Benchmarks"
      subtitle="Multi-horizon trends, merchant category exposure, risk distribution, and simulated model telemetry"
      actions={
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs">
            {(["daily", "weekly", "monthly"] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`rounded-lg px-3 py-1.5 font-medium capitalize transition ${
                  timeframe === tf ? "bg-violet-600 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
          <button onClick={downloadAnalyticsReport} className="btn-secondary text-xs">
            <Download className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      }
    >
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <div>
          <p className="font-semibold text-white">{MOCK_DEMO_MODEL_METRICS.bannerNote}</p>
          <p className="mt-1 text-amber-100/80">
            Category and Risk Distribution charts reflect your live local transaction state, while Benchmark Metrics and
            Confusion Matrix represent clearly labeled simulated evaluation profiles.
          </p>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="glass-card p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Confirmed Fraud Share (Active Data)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-300">{summaryStats.fraudPct}%</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Mean Transaction Risk Score</p>
          <p className="mt-2 font-mono text-2xl font-bold text-sky-300">{summaryStats.avgRisk} / 100</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Elevated-Risk Merchant Categories</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-300">{summaryStats.highRiskMerchants}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <AnalyticsChart
          title={`${timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Fraud Trends`}
          subtitle="Flagged detection rate (%) vs confirmed fraud percentage"
          badge="Dynamic + Demo"
          heightClass="h-72"
          className="lg:col-span-8"
        >
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="monotone"
              dataKey="detectionRate"
              name="Flagged Detection Rate %"
              stroke="#8b5cf6"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="fraudRate"
              name="Fraud Rate %"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          </LineChart>
        </AnalyticsChart>

        <AnalyticsChart
          title="Risk Distribution"
          subtitle="Transaction volume count by risk tier"
          badge="Live State"
          heightClass="h-72"
          className="lg:col-span-4"
        >
          <BarChart data={riskDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis dataKey="level" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Bar dataKey="count" name="Transactions" radius={[6, 6, 0, 0]}>
              {riskDistribution.map((entry) => (
                <Cell key={entry.level} fill={RISK_COLORS[entry.level] || "#8b5cf6"} />
              ))}
            </Bar>
          </BarChart>
        </AnalyticsChart>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <AnalyticsChart
          title="Merchant Category Analysis"
          subtitle="Transaction volume ($) vs flagged fraud rate (%) by category"
          badge="Live State"
          heightClass="h-72"
          className="lg:col-span-7"
        >
          <ComposedChart data={merchantAnalysis}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis
              dataKey="category"
              stroke="#94a3b8"
              fontSize={10}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={60}
            />
            <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} />
            <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" fontSize={11} unit="%" />
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar yAxisId="left" dataKey="volume" name="Volume ($)" fill="#6366f1" radius={[6, 6, 0, 0]} />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="fraudRate"
              name="Flagged Rate %"
              stroke="#f59e0b"
              strokeWidth={2.5}
            />
          </ComposedChart>
        </AnalyticsChart>

        <div className="glass-card p-5 lg:col-span-5 overflow-x-auto">
          <h2 className="text-sm font-semibold text-white">Category Breakdown</h2>
          <p className="mb-3 text-xs text-slate-400">Sorted by gross payment volume</p>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2">Category</th>
                <th className="pb-2">Tx</th>
                <th className="pb-2">Volume</th>
                <th className="pb-2 text-right">Risk %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {merchantAnalysis.map((m) => (
                <tr key={m.category}>
                  <td className="py-2 text-slate-200">{m.category}</td>
                  <td className="py-2 font-mono text-slate-400">{m.total}</td>
                  <td className="py-2 font-mono text-white">{formatCurrency(m.volume)}</td>
                  <td className="py-2 text-right font-mono font-semibold text-amber-300">{m.fraudRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Performance Metrics & Interactive Confusion Matrix */}
      <div className="mt-6 glass-card p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">
              Model Performance Metrics ({MOCK_DEMO_MODEL_METRICS.modelName})
            </h2>
            <p className="text-xs text-slate-400">
              Clearly labeled DEMO / SIMULATED benchmark metrics for frontend interface demonstration
            </p>
          </div>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-200">
            DEMO DATA
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Recall", value: `${MOCK_DEMO_MODEL_METRICS.recall}%`, cls: "text-emerald-300" },
            { label: "Precision", value: `${MOCK_DEMO_MODEL_METRICS.precision}%`, cls: "text-sky-300" },
            { label: "F1-Score", value: `${MOCK_DEMO_MODEL_METRICS.f1Score}%`, cls: "text-violet-300" },
            { label: "PR-AUC", value: MOCK_DEMO_MODEL_METRICS.prAuc.toFixed(3), cls: "text-amber-300" },
            { label: "ROC-AUC", value: MOCK_DEMO_MODEL_METRICS.rocAuc.toFixed(3), cls: "text-sky-300" },
            { label: "Accuracy", value: `${MOCK_DEMO_MODEL_METRICS.accuracy}%`, cls: "text-slate-200" },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] text-slate-400">{item.label}</p>
              <p className={`mt-1.5 font-mono text-xl font-bold ${item.cls}`}>{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 lg:col-span-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Confusion Matrix (Interactive Demo)</h3>
              <p className="text-xs text-slate-400">Click any cell to inspect its classification meaning</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              {(
                [
                  { key: "tn", label: "True Negative", val: cm.tn, cls: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300" },
                  { key: "fp", label: "False Positive", val: cm.fp, cls: "border-amber-500/30 bg-amber-500/15 text-amber-300" },
                  { key: "fn", label: "False Negative", val: cm.fn, cls: "border-rose-500/30 bg-rose-500/15 text-rose-300" },
                  { key: "tp", label: "True Positive", val: cm.tp, cls: "border-sky-500/30 bg-sky-500/15 text-sky-300" },
                ] as const
              ).map((cell) => (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setActiveCell(cell.key)}
                  className={`rounded-xl border p-4 transition ${cell.cls} ${
                    activeCell === cell.key ? "ring-2 ring-white/60 scale-[1.02]" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <p className="text-[11px] uppercase">{cell.label}</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">{cell.val.toLocaleString()}</p>
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
              <p className="font-semibold text-white">{MATRIX_EXPLANATIONS[activeCell].title}</p>
              <p className="mt-1 text-slate-400">{MATRIX_EXPLANATIONS[activeCell].detail}</p>
            </div>
          </div>

          <AnalyticsChart
            title="Simulated Feature Weights (Demo)"
            subtitle="Mock relative importance across transaction signals"
            badge="Demo"
            heightClass="h-64"
            className="lg:col-span-7 bg-slate-950/60"
          >
            <BarChart data={MOCK_DEMO_MODEL_METRICS.featureImportance} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} />
              <YAxis dataKey="feature" type="category" stroke="#cbd5e1" fontSize={11} width={150} />
              <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
              <Bar dataKey="weight" name="Relative Weight" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </AnalyticsChart>
        </div>
      </div>
    </ShellLayout>
  );
}
