"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Info, UploadCloud } from "lucide-react";
import { ShellLayout } from "@/components/ShellLayout";
import { FraudDetectionForm } from "@/components/FraudDetectionForm";
import { RiskScoreCard } from "@/components/RiskScoreCard";
import { TransactionTable } from "@/components/TransactionTable";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";
import { formatCurrency } from "@/lib/formatters";
import type { BatchSimulationSummary, FraudAnalysisInput, FraudSimulationResult } from "@/lib/types";

const SAMPLE_CSV = `amount,transaction_time,merchant_name,merchant_category,location,tx_frequency_24h,distance_from_prev_km,prev_pattern
42.50,2026-12-03T13:20:00Z,Trader Joe's,Grocery & Supermarket,"New York, NY, USA",1,2.4,Normal
1290.00,2026-12-03T23:45:00Z,Newegg Direct,Electronics,"London, UK",5,640.0,New Merchant
5400.00,2026-12-03T02:15:00Z,Apex Crypto OTC,Crypto & Digital Assets,"Lagos, Nigeria (VPN)",14,8200.0,Cross-Border Anomaly
89.20,2026-12-03T18:10:00Z,Shell Station,Gas & Fuel,"Austin, TX, USA",2,6.5,Normal
3950.00,2026-12-03T03:05:00Z,Global Wire Express,Wire / Money Transfer,"Offshore Proxy, Cayman",12,6800.0,Rapid Velocity Burst`;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function FraudDetectionPage() {
  const { transactions, settings, analyzeTransactionSimulated, analyzeBatchSimulated } = useCreditGuard();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"single" | "batch">("single");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FraudSimulationResult | null>(null);

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchSummary, setBatchSummary] = useState<BatchSimulationSummary | null>(null);

  const recentSimulations = transactions.filter((t) => t.isSimulatedEntry).slice(0, 5);

  const handleAnalyze = (input: FraudAnalysisInput) => {
    setIsLoading(true);
    setTimeout(() => {
      const sim = analyzeTransactionSimulated(input);
      setResult(sim);
      setIsLoading(false);

      if (settings.notifications.criticalAlertToast || sim.prediction === "Legitimate") {
        showToast({
          type:
            sim.prediction === "Fraudulent"
              ? "error"
              : sim.prediction === "Suspicious"
                ? "warning"
                : "success",
          title: `DEMO Prediction: ${sim.prediction} (${sim.riskScore}/100)`,
          description: "Simulated transaction saved to local history & alerts.",
        });
      }
    }, 550);
  };

  const downloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "creditguard-sample-batch.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: "info", title: "Sample CSV Downloaded" });
  };

  const handleBatchUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      showToast({ type: "warning", title: "No file selected", description: "Choose a .csv file first." });
      return;
    }

    setBatchLoading(true);
    try {
      const rawText = await csvFile.text();
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        throw new Error("CSV must include a header row and at least one transaction row.");
      }

      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const inputs: FraudAnalysisInput[] = [];

      for (let i = 1; i < lines.length; i += 1) {
        const cols = parseCsvLine(lines[i]);
        const row: Record<string, string> = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx] ?? "";
        });

        const amount = parseFloat(row.amount || row.transaction_amount || "0");
        if (!Number.isFinite(amount) || amount <= 0) {
          throw new Error(`Row ${i} has an invalid transaction amount.`);
        }

        inputs.push({
          amount,
          transactionTime: row.transaction_time || row.time || new Date().toISOString().slice(0, 16),
          merchantName: row.merchant_name || row.merchant || `CSV Merchant #${i}`,
          merchantCategory: row.merchant_category || row.category || "Online Retail",
          location: row.location || row.transaction_location || "New York, NY, USA",
          txFrequency24h: Math.max(1, parseInt(row.tx_frequency_24h || row.frequency || "2", 10) || 2),
          distanceFromPrevKm: Math.max(0, parseFloat(row.distance_from_prev_km || row.distance || "5") || 5),
          prevPattern: row.prev_pattern || row.previous_pattern || "Normal",
        });
      }

      setTimeout(() => {
        const summary = analyzeBatchSimulated(inputs);
        setBatchSummary(summary);
        setBatchLoading(false);
        showToast({
          type: summary.fraudulentCount > 0 ? "warning" : "success",
          title: `Batch Complete: ${summary.totalProcessed} scored (Demo)`,
          description: `${summary.fraudulentCount} Fraudulent • ${summary.suspiciousCount} Suspicious • ${summary.legitimateCount} Legitimate`,
        });
      }, 650);
    } catch (err) {
      setBatchLoading(false);
      showToast({
        type: "error",
        title: "CSV Parse Error",
        description: err instanceof Error ? err.message : "Could not read CSV file.",
      });
    }
  };

  const downloadBatchReport = () => {
    if (!batchSummary) return;
    const header = "Transaction ID,Merchant,Category,Amount,Location,Risk Score,Prediction,Status\n";
    const rows = batchSummary.results
      .map(
        (r) =>
          `${r.id},"${r.merchant}","${r.merchantCategory}",${r.amount.toFixed(2)},"${r.location}",${r.riskScore},${r.prediction},${r.status}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "creditguard-batch-simulated-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ShellLayout
      title="Fraud Detection Simulator"
      subtitle="Single-transaction risk analysis and client-side Batch CSV screening"
      actions={
        <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs">
          <button
            onClick={() => setTab("single")}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              tab === "single" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Single Analysis
          </button>
          <button
            onClick={() => setTab("batch")}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              tab === "batch" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Batch CSV Screening
          </button>
        </div>
      }
    >
      <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
        <Info className="h-4 w-4 shrink-0 text-amber-300" />
        <span>
          <strong>DEMO / SIMULATED INTERFACE:</strong> Predictions run locally in your browser using deterministic
          scoring rules (threshold: {settings.notifications.alertThreshold}/100) and persist in local storage.
        </span>
      </div>

      {tab === "single" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FraudDetectionForm onSubmit={handleAnalyze} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-5">
              <RiskScoreCard result={result} isLoading={isLoading} />
            </div>
          </div>

          {recentSimulations.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">Your Recent Simulated Checks</h3>
              <TransactionTable transactions={recentSimulations} />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-white">Client-Side Batch CSV Screening (Demo)</h2>
                <p className="text-xs text-slate-400">
                  Parse and score any CSV transaction file locally in your browser—results sync to Dashboard,
                  Transactions, and Alerts.
                </p>
              </div>
              <button type="button" onClick={downloadSampleCsv} className="btn-secondary text-xs">
                <FileSpreadsheet className="h-4 w-4 text-sky-400" />
                Download Sample CSV
              </button>
            </div>

            <form onSubmit={handleBatchUpload} className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/5 px-6 py-8 text-sm text-slate-300 transition hover:border-sky-400/60 hover:bg-sky-500/10">
                <UploadCloud className="h-6 w-6 text-sky-400" />
                <span>{csvFile ? `Selected: ${csvFile.name}` : "Click to choose a .csv transaction file"}</span>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                />
              </label>

              <button type="submit" disabled={batchLoading || !csvFile} className="btn-primary px-6 py-4">
                {batchLoading ? "Scoring CSV..." : "Run Simulated Batch"}
              </button>
            </form>
          </div>

          {batchLoading && (
            <div className="glass-card p-8">
              <LoadingSpinner size="lg" label="Parsing CSV rows and computing simulated risk scores..." />
            </div>
          )}

          {batchSummary && !batchLoading && (
            <div className="glass-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-white">Batch Screening Summary (DEMO)</h3>
                  <p className="text-xs text-slate-400">
                    Processed {batchSummary.totalProcessed} rows • Total {formatCurrency(batchSummary.totalAmount)} •
                    Flagged Exposure{" "}
                    <span className="font-semibold text-rose-300">
                      {formatCurrency(batchSummary.potentialFraudAmount)}
                    </span>
                  </p>
                </div>
                <button onClick={downloadBatchReport} className="btn-secondary text-xs">
                  <Download className="h-4 w-4 text-sky-400" />
                  Download Batch Report CSV
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <p className="text-xs text-emerald-300">Legitimate</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">{batchSummary.legitimateCount}</p>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                  <p className="text-xs text-amber-300">Suspicious</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">{batchSummary.suspiciousCount}</p>
                </div>
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
                  <p className="text-xs text-rose-300">Fraudulent</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">{batchSummary.fraudulentCount}</p>
                </div>
              </div>

              <TransactionTable transactions={batchSummary.results} />
            </div>
          )}
        </div>
      )}
    </ShellLayout>
  );
}
