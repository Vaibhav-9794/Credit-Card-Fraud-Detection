"use client";

import React from "react";
import { ArrowUpDown, Eye } from "lucide-react";
import type { TransactionItem } from "@/lib/types";
import {
  PredictionBadge,
  RiskScoreBar,
  StatusBadge,
  formatCurrency,
  formatDateTime,
  maskLocationText,
} from "@/lib/formatters";
import { useCreditGuard } from "@/components/creditguard-context";

export function TransactionTable({
  transactions,
  onSelectTransaction,
  sortBy,
  onToggleSort,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  emptyMessage = "No transactions match the current criteria.",
}: {
  transactions: TransactionItem[];
  onSelectTransaction?: (tx: TransactionItem) => void;
  sortBy?: "dateTime" | "amount" | "riskScore";
  onToggleSort?: (col: "dateTime" | "amount" | "riskScore") => void;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  emptyMessage?: string;
}) {
  const { settings } = useCreditGuard();
  const selectable = Boolean(selectedIds && onToggleSelect && onToggleSelectAll);
  const allSelected =
    selectable && transactions.length > 0 && transactions.every((t) => selectedIds!.includes(t.id));

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/10 text-slate-400">
            {selectable && (
              <th className="pb-3 pr-2 w-8">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="h-3.5 w-3.5 accent-violet-500 cursor-pointer"
                  aria-label="Select all visible transactions"
                />
              </th>
            )}
            <th className="pb-3 font-medium">Transaction ID</th>
            <th className="pb-3 font-medium">
              {onToggleSort ? (
                <button
                  onClick={() => onToggleSort("amount")}
                  className={`inline-flex items-center gap-1 hover:text-white ${
                    sortBy === "amount" ? "text-sky-300" : ""
                  }`}
                >
                  Amount <ArrowUpDown className="h-3 w-3" />
                </button>
              ) : (
                "Amount"
              )}
            </th>
            <th className="pb-3 font-medium">
              {onToggleSort ? (
                <button
                  onClick={() => onToggleSort("dateTime")}
                  className={`inline-flex items-center gap-1 hover:text-white ${
                    sortBy === "dateTime" ? "text-sky-300" : ""
                  }`}
                >
                  Date &amp; Time <ArrowUpDown className="h-3 w-3" />
                </button>
              ) : (
                "Date & Time"
              )}
            </th>
            <th className="pb-3 font-medium">Merchant</th>
            <th className="pb-3 font-medium">
              {onToggleSort ? (
                <button
                  onClick={() => onToggleSort("riskScore")}
                  className={`inline-flex items-center gap-1 hover:text-white ${
                    sortBy === "riskScore" ? "text-sky-300" : ""
                  }`}
                >
                  Risk Score <ArrowUpDown className="h-3 w-3" />
                </button>
              ) : (
                "Risk Score"
              )}
            </th>
            <th className="pb-3 font-medium">Prediction</th>
            <th className="pb-3 font-medium">Status</th>
            {onSelectTransaction && <th className="pb-3 text-right font-medium">Details</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {transactions.map((tx) => (
            <tr key={tx.id} className="transition hover:bg-white/[0.03]">
              {selectable && (
                <td className="py-3.5 pr-2">
                  <input
                    type="checkbox"
                    checked={selectedIds!.includes(tx.id)}
                    onChange={() => onToggleSelect!(tx.id)}
                    className="h-3.5 w-3.5 accent-violet-500 cursor-pointer"
                    aria-label={`Select ${tx.id}`}
                  />
                </td>
              )}
              <td className="py-3.5">
                <div className="font-mono text-sky-300">{tx.id}</div>
                {tx.isSimulatedEntry && (
                  <span className="text-[10px] font-medium text-violet-300">Simulated Entry</span>
                )}
              </td>
              <td className="py-3.5 font-mono font-semibold text-white">{formatCurrency(tx.amount)}</td>
              <td className="py-3.5 text-slate-400">{formatDateTime(tx.dateTime)}</td>
              <td className="py-3.5">
                <div className="font-medium text-slate-100">{tx.merchant}</div>
                <div className="text-[11px] text-slate-400">
                  {tx.merchantCategory} • {maskLocationText(tx.location, settings.account.maskLocations)}
                </div>
              </td>
              <td className="py-3.5">
                <RiskScoreBar score={tx.riskScore} />
              </td>
              <td className="py-3.5">
                <PredictionBadge prediction={tx.prediction} />
              </td>
              <td className="py-3.5">
                <StatusBadge status={tx.status} />
              </td>
              {onSelectTransaction && (
                <td className="py-3.5 text-right">
                  <button
                    onClick={() => onSelectTransaction(tx)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200 transition hover:border-sky-400/40 hover:text-sky-300"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                </td>
              )}
            </tr>
          ))}
          {transactions.length === 0 && (
            <tr>
              <td
                colSpan={(onSelectTransaction ? 8 : 7) + (selectable ? 1 : 0)}
                className="py-10 text-center text-slate-400"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
