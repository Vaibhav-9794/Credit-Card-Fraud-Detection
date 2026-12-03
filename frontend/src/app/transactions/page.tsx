"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Download, RotateCcw, Search, Trash2, X } from "lucide-react";
import { ShellLayout } from "@/components/ShellLayout";
import { TransactionTable } from "@/components/TransactionTable";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { formatCurrency, maskLocationText } from "@/lib/formatters";
import type { TransactionItem, TransactionStatus } from "@/lib/types";

function TransactionsContent() {
  const {
    transactions,
    settings,
    updateTransactionStatus,
    bulkUpdateTransactionStatus,
    deleteTransactions,
  } = useCreditGuard();
  const { showToast } = useToast();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [predictionFilter, setPredictionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"dateTime" | "amount" | "riskScore">("dateTime");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selected, setSelected] = useState<TransactionItem | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      if (q) {
        const match =
          tx.id.toLowerCase().includes(q) ||
          tx.merchant.toLowerCase().includes(q) ||
          tx.merchantCategory.toLowerCase().includes(q) ||
          tx.location.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (predictionFilter !== "All" && tx.prediction !== predictionFilter) return false;
      if (statusFilter !== "All" && tx.status !== statusFilter) return false;
      if (riskFilter !== "All" && tx.riskLevel !== riskFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "amount") cmp = a.amount - b.amount;
      else if (sortBy === "riskScore") cmp = a.riskScore - b.riskScore;
      else cmp = new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [transactions, search, predictionFilter, statusFilter, riskFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedTransactions = filteredTransactions.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (col: "dateTime" | "amount" | "riskScore") => {
    if (sortBy === col) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setPredictionFilter("All");
    setStatusFilter("All");
    setRiskFilter("All");
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = paginatedTransactions.map((t) => t.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleBulkStatus = (status: TransactionStatus) => {
    bulkUpdateTransactionStatus(selectedIds, status);
    showToast({ type: "success", title: `Updated ${selectedIds.length} transactions → ${status}` });
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    const count = selectedIds.length;
    deleteTransactions(selectedIds);
    setSelectedIds([]);
    showToast({ type: "info", title: `Removed ${count} transactions from local view` });
  };

  const exportCsv = () => {
    if (filteredTransactions.length === 0) {
      showToast({
        type: "warning",
        title: "No rows to export",
        description: "Adjust filters so at least one transaction is visible.",
      });
      return;
    }

    const header =
      "Transaction ID,Amount (USD),Date & Time,Merchant,Category,Location,Risk Score,Prediction,Status\n";
    const rows = filteredTransactions
      .map(
        (tx) =>
          `${tx.id},${tx.amount.toFixed(2)},${tx.dateTime},"${tx.merchant}","${tx.merchantCategory}","${tx.location}",${tx.riskScore},${tx.prediction},${tx.status}`
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "creditguard-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);

    showToast({
      type: "success",
      title: "CSV Export Downloaded",
      description: `Exported ${filteredTransactions.length} transactions.`,
    });
  };

  const exportSingleJson = (tx: TransactionItem) => {
    const blob = new Blob([JSON.stringify(tx, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tx.id}-audit.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = (id: string, status: TransactionStatus) => {
    updateTransactionStatus(id, status);
    if (selected?.id === id) {
      setSelected({ ...selected, status });
    }
    showToast({
      type: "success",
      title: `Status updated to ${status}`,
      description: `${id} persisted in local storage.`,
    });
  };

  return (
    <ShellLayout
      title="Transactions History"
      subtitle={`Search, filter, sort, bulk-manage, and export CSV (${filteredTransactions.length} matching)`}
      actions={
        <button onClick={exportCsv} className="btn-secondary text-xs">
          <Download className="h-4 w-4 text-sky-400" />
          Export CSV
        </button>
      }
    >
      {/* Search & Filters */}
      <div className="glass-card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, merchant, category, or location..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={predictionFilter}
          onChange={(e) => {
            setPredictionFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="All">All Predictions</option>
          <option value="Legitimate">Legitimate</option>
          <option value="Suspicious">Suspicious</option>
          <option value="Fraudulent">Fraudulent</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="All">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Under Review">Under Review</option>
          <option value="Flagged">Flagged</option>
          <option value="Blocked">Blocked</option>
        </select>

        <select
          value={riskFilter}
          onChange={(e) => {
            setRiskFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="All">All Risk Levels</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/35 bg-violet-500/15 px-4 py-3 text-xs">
          <span className="font-semibold text-white">{selectedIds.length} transaction(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => handleBulkStatus("Approved")} className="btn-secondary px-2.5 py-1 text-xs">
              Approve Selected
            </button>
            <button onClick={() => handleBulkStatus("Flagged")} className="btn-secondary px-2.5 py-1 text-xs">
              Flag Selected
            </button>
            <button onClick={() => handleBulkStatus("Blocked")} className="btn-secondary px-2.5 py-1 text-xs">
              Block Selected
            </button>
            <button
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/15 px-2.5 py-1 text-xs text-rose-200 hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Table Card */}
      <div className="glass-card p-5">
        {filteredTransactions.length > 0 ? (
          <>
            <TransactionTable
              transactions={paginatedTransactions}
              sortBy={sortBy}
              onToggleSort={toggleSort}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAllVisible}
              onSelectTransaction={(tx) => setSelected(tx)}
            />

            {/* Pagination Footer */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1 text-slate-200"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <span>
                  Page <strong className="text-white">{safePage}</strong> of{" "}
                  <strong className="text-white">{totalPages}</strong>
                </span>
                <div className="flex gap-1.5">
                  <button
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary px-2.5 py-1"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="btn-secondary px-2.5 py-1"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-semibold text-white">No matching transactions</p>
            <p className="mt-1 text-xs text-slate-400">
              Try clearing your search query or resetting prediction/status/risk filters.
            </p>
            <button onClick={resetFilters} className="btn-secondary mt-4 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Inspection Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card max-h-[90vh] w-full max-w-xl space-y-5 overflow-y-auto p-6">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-xs text-sky-400">{selected.id}</p>
                <h3 className="mt-1 text-lg font-bold text-white">{selected.merchant}</h3>
                <p className="text-xs text-slate-400">
                  {selected.merchantCategory} •{" "}
                  {maskLocationText(selected.location, settings.account.maskLocations)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => exportSingleJson(selected)} className="btn-secondary px-2.5 py-1 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  JSON
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Amount</p>
                <p className="mt-1 font-mono font-bold text-white">{formatCurrency(selected.amount)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Risk Score</p>
                <p className="mt-1 font-mono font-bold text-white">{selected.riskScore}/100</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">24h Frequency</p>
                <p className="mt-1 font-mono font-bold text-white">{selected.txFrequency24h} tx</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-slate-400">Prev Distance</p>
                <p className="mt-1 font-mono font-bold text-white">{selected.distanceFromPrevKm} km</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Simulated Risk Drivers (Demo)
              </p>
              {selected.reasons.map((r, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                  <div className="flex justify-between font-semibold text-slate-100">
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

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="text-xs text-slate-400">Update Status:</span>
              <div className="flex flex-wrap gap-2">
                {(["Approved", "Under Review", "Flagged", "Blocked"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(selected.id, st)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      selected.status === st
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

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-navy-950">
          <LoadingSpinner size="lg" label="Loading transactions..." />
        </div>
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}
