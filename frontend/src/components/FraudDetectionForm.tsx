"use client";

import React, { useState } from "react";
import { Dices, Lock, Sparkles } from "lucide-react";
import { MERCHANT_CATEGORIES, PREV_PATTERNS } from "@/data/mock-data";
import type { FraudAnalysisInput } from "@/lib/types";

function getLocalDatetimeString() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function FraudDetectionForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (input: FraudAnalysisInput) => void;
  isLoading: boolean;
}) {
  const [form, setForm] = useState<FraudAnalysisInput>({
    amount: 148.5,
    transactionTime: getLocalDatetimeString(),
    merchantName: "Amazon Marketplace",
    merchantCategory: "Online Retail",
    location: "New York, NY, USA",
    txFrequency24h: 2,
    distanceFromPrevKm: 4.5,
    prevPattern: "Normal",
  });
  const [error, setError] = useState<string>("");

  const loadPreset = (kind: "safe" | "suspicious" | "fraud") => {
    setError("");
    const baseDate = getLocalDatetimeString().slice(0, 10);
    if (kind === "safe") {
      setForm({
        amount: 68.4,
        transactionTime: `${baseDate}T14:20`,
        merchantName: "Whole Foods Market",
        merchantCategory: "Grocery & Supermarket",
        location: "New York, NY, USA",
        txFrequency24h: 1,
        distanceFromPrevKm: 2.3,
        prevPattern: "Normal",
      });
    } else if (kind === "suspicious") {
      setForm({
        amount: 1320.0,
        transactionTime: `${baseDate}T23:45`,
        merchantName: "Farfetch Boutique",
        merchantCategory: "Luxury Goods",
        location: "London, UK",
        txFrequency24h: 6,
        distanceFromPrevKm: 640,
        prevPattern: "New Merchant",
      });
    } else {
      setForm({
        amount: 5450.0,
        transactionTime: `${baseDate}T02:30`,
        merchantName: "Apex Crypto OTC",
        merchantCategory: "Crypto & Digital Assets",
        location: "Lagos, Nigeria (VPN)",
        txFrequency24h: 14,
        distanceFromPrevKm: 8200,
        prevPattern: "Cross-Border Anomaly",
      });
    }
  };

  const randomize = () => {
    setError("");
    const merchants = [
      "Target Express",
      "Apple Online Store",
      "Dubai Duty Free",
      "BitVault OTC",
      "Delta Air Lines",
      "Steam Digital",
    ];
    const locs = [
      "New York, NY, USA",
      "Austin, TX, USA",
      "London, UK",
      "Tokyo, Japan",
      "Lagos, Nigeria (VPN)",
      "Offshore Proxy, Cayman",
    ];
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, "0");
    const min = String(Math.floor(Math.random() * 60)).padStart(2, "0");
    const baseDate = getLocalDatetimeString().slice(0, 10);
    setForm({
      amount: Number((12 + Math.random() * 6200).toFixed(2)),
      transactionTime: `${baseDate}T${hour}:${min}`,
      merchantName: merchants[Math.floor(Math.random() * merchants.length)],
      merchantCategory: MERCHANT_CATEGORIES[Math.floor(Math.random() * MERCHANT_CATEGORIES.length)],
      location: locs[Math.floor(Math.random() * locs.length)],
      txFrequency24h: 1 + Math.floor(Math.random() * 16),
      distanceFromPrevKm: Number((Math.random() * 8800).toFixed(1)),
      prevPattern: PREV_PATTERNS[Math.floor(Math.random() * PREV_PATTERNS.length)],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!Number.isFinite(form.amount) || form.amount <= 0 || form.amount > 1000000) {
      setError("Transaction Amount must be between $0.01 and $1,000,000.");
      return;
    }
    if (!form.transactionTime) {
      setError("Please select a valid transaction date and time.");
      return;
    }
    if (!form.location.trim()) {
      setError("Transaction Location is required.");
      return;
    }
    if (!Number.isFinite(form.txFrequency24h) || form.txFrequency24h < 1 || form.txFrequency24h > 500) {
      setError("Transaction Frequency must be between 1 and 500.");
      return;
    }
    if (!Number.isFinite(form.distanceFromPrevKm) || form.distanceFromPrevKm < 0 || form.distanceFromPrevKm > 25000) {
      setError("Distance from Previous Transaction must be between 0 and 25,000 km.");
      return;
    }

    onSubmit(form);
  };

  return (
    <div className="glass-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-base font-semibold text-white">Transaction Analysis Form</h2>
          <p className="text-xs text-slate-400">
            Simulated frontend scoring workflow using local mock rules (Demo Only)
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => loadPreset("safe")}
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            Legitimate Preset
          </button>
          <button
            type="button"
            onClick={() => loadPreset("suspicious")}
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            Suspicious Preset
          </button>
          <button
            type="button"
            onClick={() => loadPreset("fraud")}
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            Fraudulent Preset
          </button>
          <button
            type="button"
            onClick={randomize}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Dices className="h-3 w-3 text-sky-400" />
            Randomize
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2 text-xs text-emerald-200">
        <Lock className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>Privacy Notice: Do not enter real credit card numbers, CVVs, PINs, or bank credentials.</span>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Transaction Amount (USD) *</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max="1000000"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
            className="input-field font-mono"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Transaction Time *</label>
          <input
            type="datetime-local"
            value={form.transactionTime.slice(0, 16)}
            onChange={(e) => setForm({ ...form, transactionTime: e.target.value })}
            className="input-field font-mono"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Merchant Name</label>
          <input
            type="text"
            value={form.merchantName}
            onChange={(e) => setForm({ ...form, merchantName: e.target.value })}
            placeholder="e.g. Amazon Marketplace"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Merchant Category *</label>
          <select
            value={form.merchantCategory}
            onChange={(e) => setForm({ ...form, merchantCategory: e.target.value })}
            className="input-field"
          >
            {MERCHANT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Transaction Location *</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g. New York, NY, USA"
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Transaction Frequency (24h) *</label>
          <input
            type="number"
            min="1"
            max="500"
            value={form.txFrequency24h}
            onChange={(e) => setForm({ ...form, txFrequency24h: parseInt(e.target.value, 10) || 0 })}
            className="input-field font-mono"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Distance from Previous Transaction (km) *
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="25000"
            value={form.distanceFromPrevKm}
            onChange={(e) => setForm({ ...form, distanceFromPrevKm: parseFloat(e.target.value) || 0 })}
            className="input-field font-mono"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Previous Transaction Pattern *</label>
          <select
            value={form.prevPattern}
            onChange={(e) => setForm({ ...form, prevPattern: e.target.value })}
            className="input-field"
          >
            {PREV_PATTERNS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-2 sm:col-span-2">
          <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-sm">
            {isLoading ? (
              "Simulating Risk Analysis..."
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Transaction
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
