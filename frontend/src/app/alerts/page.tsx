"use client";

import React, { useMemo, useState } from "react";
import { AlertOctagon, BellRing, CheckCheck, RotateCcw, Search, ShieldAlert, X, Zap } from "lucide-react";
import { ShellLayout } from "@/components/ShellLayout";
import { FraudAlertCard } from "@/components/FraudAlertCard";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { formatCurrency, maskLocationText } from "@/lib/formatters";
import type { AlertSeverity, AlertStatus, TransactionItem } from "@/lib/types";

const ALERT_TYPES = [
  "All",
  "High-Risk Transaction",
  "Suspicious Activity",
  "Unusual Spending Pattern",
  "Multiple Rapid Transactions",
  "Large Transaction Alert",
] as const;

export default function AlertsPage() {
  const {
    alerts,
    transactions,
    settings,
    updateAlertStatus,
    updateAlertNote,
    markAllOpenAlertsReviewed,
  } = useCreditGuard();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"All" | AlertSeverity>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | AlertStatus>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [inspectedTx, setInspectedTx] = useState<TransactionItem | null>(null);

  const severityCounts = useMemo(() => {
    return {
      Critical: alerts.filter((a) => a.severity === "Critical").length,
      High: alerts.filter((a) => a.severity === "High").length,
      Medium: alerts.filter((a) => a.severity === "Medium").length,
      Low: alerts.filter((a) => a.severity === "Low").length,
    };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (q) {
        const hit =
          a.id.toLowerCase().includes(q) ||
          a.transactionId.toLowerCase().includes(q) ||
          a.merchant.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (severityFilter !== "All" && a.severity !== severityFilter) return false;
      if (statusFilter !== "All" && a.status !== statusFilter) return false;
      if (typeFilter !== "All" && a.alertType !== typeFilter) return false;
      return true;
    });
  }, [alerts, search, severityFilter, statusFilter, typeFilter]);

  const handleStatusUpdate = (id: string, status: AlertStatus) => {
    updateAlertStatus(id, status);
    showToast({
      type: status === "Reviewed" ? "success" : "info",
      title: `Alert ${id} → ${status}`,
      description: "Saved to local browser storage.",
    });
  };

  const handleNoteUpdate = (id: string, note: string) => {
    updateAlertNote(id, note);
    showToast({ type: "success", title: "Investigation Note Saved", description: id });
  };

  const handleMarkAllReviewed = () => {
    const count = markAllOpenAlertsReviewed();
    showToast({
      type: count > 0 ? "success" : "info",
      title: count > 0 ? `Marked ${count} open alerts as Reviewed` : "No open alerts remaining",
    });
  };

  const handleInspectTransaction = (transactionId: string) => {
    const found = transactions.find((t) => t.id === transactionId);
    if (found) {
      setInspectedTx(found);
    } else {
      showToast({
        type: "warning",
        title: "Transaction not found",
        description: `${transactionId} may have been removed from the transaction list.`,
      });
    }
  };

  const severityCards: Array<{
    level: AlertSeverity;
    label: string;
    style: string;
    icon: React.ReactNode;
  }> = [
    {
      level: "Critical",
      label: "Critical Alerts",
      style: "border-rose-500/30 bg-rose-500/10",
      icon: <AlertOctagon className="h-5 w-5 text-rose-400" />,
    },
    {
      level: "High",
      label: "High Risk Alerts",
      style: "border-orange-500/30 bg-orange-500/10",
      icon: <ShieldAlert className="h-5 w-5 text-orange-400" />,
    },
    {
      level: "Medium",
      label: "Medium Risk Alerts",
      style: "border-amber-500/30 bg-amber-500/10",
      icon: <Zap className="h-5 w-5 text-amber-400" />,
    },
    {
      level: "Low",
      label: "Low Risk Alerts",
      style: "border-sky-500/30 bg-sky-500/10",
      icon: <BellRing className="h-5 w-5 text-sky-400" />,
    },
  ];

  return (
    <ShellLayout
      title="Fraud Alerts Monitoring"
      subtitle="Suspicious transaction triage queue with severity filtering, analyst notes, and bulk review"
      actions={
        <button onClick={handleMarkAllReviewed} className="btn-secondary text-xs">
          <CheckCheck className="h-4 w-4 text-emerald-400" />
          <span className="hidden sm:inline">Mark All Open Reviewed</span>
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {severityCards.map((card) => (
          <button
            key={card.level}
            onClick={() => setSeverityFilter((prev) => (prev === card.level ? "All" : card.level))}
            className={`glass-card-hover p-4 text-left ${
              severityFilter === card.level ? "ring-2 ring-sky-400" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.label}</span>
              <div className={`rounded-xl border p-2 ${card.style}`}>{card.icon}</div>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-white">{severityCounts[card.level]}</p>
            <p className="mt-1 text-[11px] text-slate-400">Click to filter {card.level} alerts</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-6 glass-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alert ID, transaction ID, or merchant..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as "All" | AlertSeverity)}
          className="input-field"
        >
          <option value="All">All Severity Levels</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field">
          {ALERT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All Alert Types" : t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "All" | AlertStatus)}
          className="input-field"
        >
          <option value="All">All Alert Statuses</option>
          <option value="Open">Open</option>
          <option value="Under Review">Under Review</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Dismissed">Dismissed</option>
        </select>
      </div>

      {/* Suspicious Transaction Cards */}
      <div className="mt-6 space-y-3">
        {filteredAlerts.map((alert) => (
          <FraudAlertCard
            key={alert.id}
            alert={alert}
            onUpdateStatus={handleStatusUpdate}
            onUpdateNote={handleNoteUpdate}
            onInspectTransaction={handleInspectTransaction}
          />
        ))}

        {filteredAlerts.length === 0 && (
          <div className="glass-card p-10 text-center">
            <p className="text-sm font-semibold text-white">No alerts match these filters</p>
            <p className="mt-1 text-xs text-slate-400">Reset filters or simulate a high-risk transaction.</p>
            <button
              onClick={() => {
                setSearch("");
                setSeverityFilter("All");
                setStatusFilter("All");
                setTypeFilter("All");
              }}
              className="btn-secondary mt-4 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Alert Filters
            </button>
          </div>
        )}
      </div>

      {/* Linked Transaction Modal */}
      {inspectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg space-y-4 p-6">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-xs text-sky-400">{inspectedTx.id}</p>
                <h3 className="mt-1 text-base font-bold text-white">{inspectedTx.merchant}</h3>
                <p className="text-xs text-slate-400">
                  {inspectedTx.merchantCategory} •{" "}
                  {maskLocationText(inspectedTx.location, settings.account.maskLocations)}
                </p>
              </div>
              <button
                onClick={() => setInspectedTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Amount</p>
                <p className="mt-1 font-mono font-bold text-white">{formatCurrency(inspectedTx.amount)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Risk Score</p>
                <p className="mt-1 font-mono font-bold text-rose-300">{inspectedTx.riskScore}/100</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">24h Frequency</p>
                <p className="mt-1 font-mono font-bold text-white">{inspectedTx.txFrequency24h} tx</p>
              </div>
            </div>
            <p className="text-xs text-slate-300">{inspectedTx.recommendedAction}</p>
          </div>
        </div>
      )}
    </ShellLayout>
  );
}
