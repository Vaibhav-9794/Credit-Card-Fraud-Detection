"use client";

import React, { useState } from "react";
import { CheckCircle2, Eye, FileSearch, MessageSquarePlus, XCircle } from "lucide-react";
import type { AlertStatus, FraudAlertItem } from "@/lib/types";
import {
  SeverityBadge,
  StatusBadge,
  formatCurrency,
  formatDateTime,
  maskLocationText,
} from "@/lib/formatters";
import { useCreditGuard } from "@/components/creditguard-context";

export function FraudAlertCard({
  alert,
  onUpdateStatus,
  onUpdateNote,
  onInspectTransaction,
}: {
  alert: FraudAlertItem;
  onUpdateStatus: (id: string, status: AlertStatus) => void;
  onUpdateNote?: (id: string, note: string) => void;
  onInspectTransaction?: (transactionId: string) => void;
}) {
  const { settings } = useCreditGuard();
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(alert.notes || "");

  const saveNote = () => {
    if (onUpdateNote) {
      onUpdateNote(alert.id, noteDraft.trim());
    }
    setEditingNote(false);
  };

  return (
    <div className="glass-card-hover p-5 space-y-3">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-sky-300">{alert.id}</span>
            <SeverityBadge severity={alert.severity} />
            <StatusBadge status={alert.status} />
            <span className="rounded-md border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 text-[11px] text-violet-200">
              {alert.alertType}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
          <p className="text-xs text-slate-400">{alert.description}</p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-400">
            <span>
              Tx: <strong className="font-mono text-slate-200">{alert.transactionId}</strong>
            </span>
            <span>
              Location:{" "}
              <strong className="text-slate-200">
                {maskLocationText(alert.location, settings.account.maskLocations)}
              </strong>
            </span>
            <span>
              Amount: <strong className="font-mono text-slate-200">{formatCurrency(alert.amount)}</strong>
            </span>
            <span>
              Risk: <strong className="font-mono text-rose-300">{alert.riskScore}/100</strong>
            </span>
            <span>{formatDateTime(alert.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onInspectTransaction && (
            <button
              onClick={() => onInspectTransaction(alert.transactionId)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <FileSearch className="h-3.5 w-3.5 text-sky-300" />
              Inspect Tx
            </button>
          )}
          {alert.status !== "Under Review" && alert.status !== "Reviewed" && (
            <button
              onClick={() => onUpdateStatus(alert.id, "Under Review")}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Eye className="h-3.5 w-3.5 text-sky-300" />
              Reviewing
            </button>
          )}
          {alert.status !== "Reviewed" ? (
            <button
              onClick={() => onUpdateStatus(alert.id, "Reviewed")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark as Reviewed
            </button>
          ) : (
            <button onClick={() => onUpdateStatus(alert.id, "Open")} className="btn-secondary px-3 py-1.5 text-xs">
              Reopen
            </button>
          )}
          {alert.status !== "Dismissed" && (
            <button
              onClick={() => onUpdateStatus(alert.id, "Dismissed")}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400 transition hover:text-slate-200"
            >
              <XCircle className="h-3.5 w-3.5" />
              Dismiss
            </button>
          )}
          {onUpdateNote && (
            <button
              onClick={() => setEditingNote((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 transition hover:text-white"
              title="Add investigation note"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Note
            </button>
          )}
        </div>
      </div>

      {alert.notes && !editingNote && (
        <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 px-3.5 py-2 text-xs text-sky-100">
          <span className="font-semibold text-sky-300">Analyst Note:</span> {alert.notes}
        </div>
      )}

      {editingNote && (
        <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-3 sm:flex-row">
          <input
            type="text"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Enter analyst triage note (saved locally)..."
            className="input-field py-1.5 text-xs"
          />
          <div className="flex gap-2 shrink-0">
            <button onClick={saveNote} className="btn-primary px-3 py-1.5 text-xs">
              Save Note
            </button>
            <button onClick={() => setEditingNote(false)} className="btn-secondary px-3 py-1.5 text-xs">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
