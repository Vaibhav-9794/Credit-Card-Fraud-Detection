"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Info,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ShellLayout } from "@/components/ShellLayout";
import { DashboardCard } from "@/components/DashboardCard";
import { AnalyticsChart, DARK_TOOLTIP_STYLE } from "@/components/AnalyticsChart";
import { TransactionTable } from "@/components/TransactionTable";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { MOCK_TRENDS_BY_TIMEFRAME } from "@/data/mock-data";
import { formatCurrency, maskLocationText } from "@/lib/formatters";
import type { TransactionItem, TransactionStatus } from "@/lib/types";

export default function DashboardPage() {
  const {
    transactions,
    settings,
    simulateLiveStreamEvent,
    updateTransactionStatus,
    resetDemoData,
  } = useCreditGuard();
  const { showToast } = useToast();

  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);
  const [streaming, setStreaming] = useState(false);

  const triggerSingleSimulation = (silentToast = false) => {
    const res = simulateLiveStreamEvent();
    if (!silentToast && (settings.notifications.criticalAlertToast || res.prediction === "Legitimate")) {
      showToast({
        type:
          res.prediction === "Fraudulent"
            ? "error"
            : res.prediction === "Suspicious"
              ? "warning"
              : "success",
        title: `Simulated Event: ${res.prediction} (${res.riskScore}/100)`,
        description: `${res.transaction.merchant} • ${formatCurrency(res.transaction.amount)}`,
      });
    }
  };

  useEffect(() => {
    if (!streaming) return;
    const interval = setInterval(() => {
      const res = simulateLiveStreamEvent();
      if (settings.notifications.criticalAlertToast && res.prediction !== "Legitimate") {
        showToast({
          type: res.prediction === "Fraudulent" ? "error" : "warning",
          title: `Live Feed Alert: ${res.prediction} (${res.riskScore}/100)`,
          description: `${res.transaction.merchant} • ${formatCurrency(res.transaction.amount)}`,
        });
      }
    }, 3500);
    return () => clearInterval(interval);
  }, [streaming, simulateLiveStreamEvent, settings.notifications.criticalAlertToast, showToast]);

  const metrics = useMemo(() => {
    const total = transactions.length;
    const legitimate = transactions.filter((t) => t.prediction === "Legitimate").length;
    const suspicious = transactions.filter((t) => t.prediction === "Suspicious").length;
    const fraudulent = transactions.filter((t) => t.prediction === "Fraudulent").length;
    const flaggedCount = fraudulent + suspicious;
    const detectionRate = total ? (flaggedCount / total) * 100 : 0;
    const totalVolume = transactions.reduce((acc, t) => acc + t.amount, 0);
    const potentialFraudAmount = transactions
      .filter((t) => t.prediction === "Fraudulent" || t.prediction === "Suspicious")
      .reduce((acc, t) => acc + t.amount, 0);

    // Dynamically fold any user-simulated entries into the latest trend bucket
    const simulatedEntries = transactions.filter((t) => t.isSimulatedEntry);
    const dynamicDaily = MOCK_TRENDS_BY_TIMEFRAME.daily.map((point, index, arr) => {
      if (index !== arr.length - 1 || simulatedEntries.length === 0) return point;
      const simLegit = simulatedEntries.filter((t) => t.prediction === "Legitimate").length;
      const simSusp = simulatedEntries.filter((t) => t.prediction === "Suspicious").length;
      const simFraud = simulatedEntries.filter((t) => t.prediction === "Fraudulent").length;
      const leg = point.legitimate + simLegit;
      const sus = point.suspicious + simSusp;
      const frd = point.fraudulent + simFraud;
      const tot = leg + sus + frd;
      return {
        ...point,
        legitimate: leg,
        suspicious: sus,
        fraudulent: frd,
        fraudRate: Number(((frd / Math.max(1, tot)) * 100).toFixed(1)),
        detectionRate: Number((((frd + sus) / Math.max(1, tot)) * 100).toFixed(1)),
      };
    });

    return {
      total,
      legitimate,
      suspicious,
      fraudulent,
      detectionRate,
      totalVolume,
      potentialFraudAmount,
      dynamicDaily,
      pieData: [
        { name: "Legitimate", value: legitimate, color: "#10B981" },
        { name: "Suspicious", value: suspicious, color: "#F59E0B" },
        { name: "Fraudulent", value: fraudulent, color: "#EF4444" },
      ],
    };
  }, [transactions]);

  const handleReset = () => {
    setStreaming(false);
    resetDemoData();
    showToast({
      type: "info",
      title: "Demo Dataset Restored",
      description: "Reset transactions, alerts, and settings back to initial mock defaults.",
    });
  };

  const handleQuickStatus = (id: string, status: TransactionStatus) => {
    updateTransactionStatus(id, status);
    if (selectedTx?.id === id) setSelectedTx({ ...selectedTx, status });
    showToast({ type: "success", title: `${id} marked ${status}` });
  };

  return (
    <ShellLayout
      title="Executive Fraud Dashboard"
      subtitle="Interactive payment monitoring, live simulated stream, and transaction risk telemetry"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStreaming((s) => !s)}
            className={`btn-secondary px-3 py-2 text-xs ${
              streaming ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200" : ""
            }`}
          >
            {streaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-emerald-400" />}
            <span className="hidden sm:inline">{streaming ? "Pause Stream" : "Live Stream"}</span>
          </button>
          <button onClick={() => triggerSingleSimulation(false)} className="btn-secondary px-3 py-2 text-xs">
            <Plus className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Simulate Tx</span>
          </button>
          <button onClick={handleReset} className="btn-secondary px-3 py-2 text-xs" title="Reset mock data">
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/25 bg-sky-500/10 px-4 py-3 text-xs text-sky-100">
        <div className="flex items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-sky-400" />
          <span>
            <strong>Interactive Prototype (Persisted Locally):</strong> Toggle <strong>Live Stream</strong>, click{" "}
            <strong>Simulate Tx</strong>, or run checks in{" "}
            <Link href="/fraud-detection" className="font-semibold text-sky-300 underline hover:text-white">
              Fraud Detection
            </Link>{" "}
            to watch all KPIs, charts, and alerts update in real time.
          </span>
        </div>
      </div>

      {/* 6 Required Dashboard KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard
          title="Total Transactions"
          value={metrics.total.toLocaleString()}
          subtitle="Monitored transactions (local state)"
          trend={streaming ? "STREAMING" : "PERSISTED"}
          icon={<CreditCard className="h-5 w-5" />}
          accent="blue"
          delay={0.02}
        />
        <DashboardCard
          title="Legitimate Transactions"
          value={metrics.legitimate.toLocaleString()}
          subtitle="Cleared under low-risk rules"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
          delay={0.06}
        />
        <DashboardCard
          title="Fraudulent Transactions"
          value={metrics.fraudulent.toLocaleString()}
          subtitle={`${metrics.suspicious} suspicious flagged for review`}
          icon={<ShieldAlert className="h-5 w-5" />}
          accent="rose"
          delay={0.1}
        />
        <DashboardCard
          title="Fraud Detection Rate"
          value={`${metrics.detectionRate.toFixed(1)}%`}
          subtitle="Combined fraudulent + suspicious rate"
          icon={<Activity className="h-5 w-5" />}
          accent="purple"
          delay={0.14}
        />
        <DashboardCard
          title="Total Transaction Volume"
          value={formatCurrency(metrics.totalVolume)}
          subtitle="Gross simulated payment flow"
          icon={<DollarSign className="h-5 w-5" />}
          accent="blue"
          delay={0.18}
        />
        <DashboardCard
          title="Potential Fraud Amount"
          value={formatCurrency(metrics.potentialFraudAmount)}
          subtitle="Flagged & blocked USD exposure"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="amber"
          delay={0.22}
        />
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <AnalyticsChart
          title="Fraud vs Legitimate Transactions"
          subtitle="Live split across active records"
          badge="Pie Chart"
        >
          <PieChart>
            <Pie
              data={metrics.pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={4}
            >
              {metrics.pieData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="rgba(15,23,42,0.8)" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
          </PieChart>
        </AnalyticsChart>

        <AnalyticsChart
          title="Transaction Trends"
          subtitle="Daily legitimate vs flagged & fraudulent counts (updates with live simulations)"
          badge="Line Chart"
          className="lg:col-span-2"
        >
          <LineChart data={metrics.dynamicDaily}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="monotone"
              dataKey="legitimate"
              name="Legitimate"
              stroke="#38bdf8"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="suspicious"
              name="Suspicious"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="fraudulent"
              name="Fraudulent"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          </LineChart>
        </AnalyticsChart>
      </div>

      {/* Fraud Detection Area Chart */}
      <div className="mt-6">
        <AnalyticsChart
          title="Fraud Detection Rate & Exposure Trend"
          subtitle="Dynamic 7-day detection rate (%) vs confirmed fraud percentage"
          badge="Area Chart"
          heightClass="h-72"
        >
          <AreaChart data={metrics.dynamicDaily}>
            <defs>
              <linearGradient id="areaDetect" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="areaFraud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
            <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Area
              type="monotone"
              dataKey="detectionRate"
              name="Flagged Detection Rate %"
              stroke="#8b5cf6"
              fill="url(#areaDetect)"
              strokeWidth={2.5}
            />
            <Area
              type="monotone"
              dataKey="fraudRate"
              name="Confirmed Fraud Rate %"
              stroke="#ef4444"
              fill="url(#areaFraud)"
              strokeWidth={2}
            />
          </AreaChart>
        </AnalyticsChart>
      </div>

      {/* Recent Transactions Table */}
      <div className="mt-6 glass-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Recent Transactions</h2>
            <p className="text-xs text-slate-400">Latest activity from simulated stream, batch uploads, and manual checks</p>
          </div>
          <Link href="/transactions" className="btn-secondary px-3 py-1.5 text-xs">
            View All
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <TransactionTable
          transactions={transactions.slice(0, 6)}
          onSelectTransaction={(tx) => setSelectedTx(tx)}
        />
      </div>

      {/* Quick Detail Modal with Status Controls */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-xs text-sky-400">{selectedTx.id}</p>
                <h3 className="mt-1 text-base font-bold text-white">{selectedTx.merchant}</h3>
                <p className="text-xs text-slate-400">
                  {selectedTx.merchantCategory} •{" "}
                  {maskLocationText(selectedTx.location, settings.account.maskLocations)}
                </p>
              </div>
              <button onClick={() => setSelectedTx(null)} className="btn-secondary px-2.5 py-1 text-xs">
                Close
              </button>
            </div>
            <p className="text-xs text-slate-300">{selectedTx.recommendedAction}</p>
            <div className="space-y-2">
              {selectedTx.reasons.map((r, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                  <div className="flex justify-between font-semibold text-white">
                    <span>{r.factor}</span>
                    <span className="font-mono text-sky-300">
                      {r.deltaPercent >= 0 ? "+" : ""}
                      {r.deltaPercent}%
                    </span>
                  </div>
                  <p className="mt-1 text-slate-400">{r.detail}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <span className="text-xs text-slate-400">Decision Override:</span>
              <div className="flex flex-wrap gap-1.5">
                {(["Approved", "Under Review", "Flagged", "Blocked"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleQuickStatus(selectedTx.id, st)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                      selectedTx.status === st
                        ? "border-sky-400 bg-sky-500/20 text-white"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </ShellLayout>
  );
}
