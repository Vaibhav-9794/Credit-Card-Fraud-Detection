"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DEFAULT_USER_SETTINGS,
  MERCHANT_CATEGORIES,
  MOCK_ALERTS,
  MOCK_TRANSACTIONS,
  PREV_PATTERNS,
  runSimulatedFraudScoring,
} from "@/data/mock-data";
import type {
  AlertStatus,
  BatchSimulationSummary,
  FraudAlertItem,
  FraudAnalysisInput,
  FraudSimulationResult,
  TransactionItem,
  TransactionStatus,
  UserSettingsState,
} from "@/lib/types";

const STORAGE_KEYS = {
  transactions: "creditguard_v1_transactions",
  alerts: "creditguard_v1_alerts",
  settings: "creditguard_v1_settings",
};

interface CreditGuardContextValue {
  transactions: TransactionItem[];
  alerts: FraudAlertItem[];
  settings: UserSettingsState;
  hydrated: boolean;
  analyzeTransactionSimulated: (input: FraudAnalysisInput) => FraudSimulationResult;
  analyzeBatchSimulated: (inputs: FraudAnalysisInput[]) => BatchSimulationSummary;
  simulateLiveStreamEvent: () => FraudSimulationResult;
  updateTransactionStatus: (id: string, status: TransactionStatus) => void;
  bulkUpdateTransactionStatus: (ids: string[], status: TransactionStatus) => void;
  deleteTransactions: (ids: string[]) => void;
  updateAlertStatus: (id: string, status: AlertStatus) => void;
  updateAlertNote: (id: string, notes: string) => void;
  markAllOpenAlertsReviewed: () => number;
  updateSettings: (updater: (prev: UserSettingsState) => UserSettingsState) => void;
  resetDemoData: () => void;
}

const CreditGuardContext = createContext<CreditGuardContextValue | undefined>(undefined);

function buildAlertFromSimulation(
  input: FraudAnalysisInput,
  result: FraudSimulationResult
): FraudAlertItem {
  const alertType =
    input.txFrequency24h >= 9 || input.prevPattern === "Rapid Velocity Burst"
      ? "Multiple Rapid Transactions"
      : input.amount >= 2500
        ? "Large Transaction Alert"
        : input.prevPattern === "High Spend Spike" || input.prevPattern === "Cross-Border Anomaly"
          ? "Unusual Spending Pattern"
          : result.riskScore >= 70
            ? "High-Risk Transaction"
            : "Suspicious Activity";

  return {
    id: `ALT-${Math.floor(4100 + Math.random() * 5899)}`,
    transactionId: result.transaction.id,
    title: `${result.riskLevel} Risk (Demo): ${result.transaction.merchant} ($${result.transaction.amount.toLocaleString()})`,
    description: `Simulated analysis flagged ${result.prediction.toLowerCase()} risk (${result.riskScore}/100).`,
    alertType,
    severity: result.riskLevel,
    status: "Open",
    merchant: result.transaction.merchant,
    location: result.transaction.location,
    amount: result.transaction.amount,
    riskScore: result.riskScore,
    createdAt: new Date().toISOString(),
  };
}

export function CreditGuardProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<TransactionItem[]>(MOCK_TRANSACTIONS);
  const [alerts, setAlerts] = useState<FraudAlertItem[]>(MOCK_ALERTS);
  const [settings, setSettings] = useState<UserSettingsState>(DEFAULT_USER_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate state from localStorage on client mount
  useEffect(() => {
    try {
      const savedTx = localStorage.getItem(STORAGE_KEYS.transactions);
      const savedAlerts = localStorage.getItem(STORAGE_KEYS.alerts);
      const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);

      if (savedTx) {
        const parsed = JSON.parse(savedTx);
        if (Array.isArray(parsed) && parsed.length > 0) setTransactions(parsed);
      }
      if (savedAlerts) {
        const parsed = JSON.parse(savedAlerts);
        if (Array.isArray(parsed)) setAlerts(parsed);
      }
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed && typeof parsed === "object") {
          setSettings({
            profile: { ...DEFAULT_USER_SETTINGS.profile, ...parsed.profile },
            theme: { ...DEFAULT_USER_SETTINGS.theme, ...parsed.theme },
            notifications: { ...DEFAULT_USER_SETTINGS.notifications, ...parsed.notifications },
            account: { ...DEFAULT_USER_SETTINGS.account, ...parsed.account },
          });
        }
      }
    } catch {
      // Ignore malformed storage entries and stick to defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [transactions, alerts, settings, hydrated]);

  const shouldTriggerAlert = useCallback(
    (input: FraudAnalysisInput, result: FraudSimulationResult) => {
      const meetsThreshold = result.riskScore >= settings.notifications.alertThreshold;
      const isVelocityTrigger = settings.notifications.velocityAlerts && input.txFrequency24h >= 8;
      return meetsThreshold || isVelocityTrigger || result.prediction === "Fraudulent";
    },
    [settings.notifications.alertThreshold, settings.notifications.velocityAlerts]
  );

  const analyzeTransactionSimulated = useCallback(
    (input: FraudAnalysisInput): FraudSimulationResult => {
      const result = runSimulatedFraudScoring(input);
      setTransactions((prev) => [result.transaction, ...prev]);

      if (shouldTriggerAlert(input, result)) {
        setAlerts((prev) => [buildAlertFromSimulation(input, result), ...prev]);
      }

      return result;
    },
    [shouldTriggerAlert]
  );

  const analyzeBatchSimulated = useCallback(
    (inputs: FraudAnalysisInput[]): BatchSimulationSummary => {
      const newTxs: TransactionItem[] = [];
      const newAlerts: FraudAlertItem[] = [];
      let legitimateCount = 0;
      let suspiciousCount = 0;
      let fraudulentCount = 0;
      let totalAmount = 0;
      let potentialFraudAmount = 0;

      inputs.forEach((input) => {
        const res = runSimulatedFraudScoring(input);
        newTxs.push(res.transaction);
        totalAmount += res.transaction.amount;

        if (res.prediction === "Fraudulent") {
          fraudulentCount += 1;
          potentialFraudAmount += res.transaction.amount;
        } else if (res.prediction === "Suspicious") {
          suspiciousCount += 1;
          potentialFraudAmount += res.transaction.amount;
        } else {
          legitimateCount += 1;
        }

        if (shouldTriggerAlert(input, res)) {
          newAlerts.push(buildAlertFromSimulation(input, res));
        }
      });

      setTransactions((prev) => [...newTxs, ...prev]);
      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev]);
      }

      return {
        totalProcessed: newTxs.length,
        legitimateCount,
        suspiciousCount,
        fraudulentCount,
        totalAmount: Number(totalAmount.toFixed(2)),
        potentialFraudAmount: Number(potentialFraudAmount.toFixed(2)),
        results: newTxs,
      };
    },
    [shouldTriggerAlert]
  );

  const simulateLiveStreamEvent = useCallback((): FraudSimulationResult => {
    const scenarios: FraudAnalysisInput[] = [
      {
        amount: Number((15 + Math.random() * 140).toFixed(2)),
        transactionTime: new Date().toISOString().slice(0, 16),
        merchantName: ["Whole Foods Market", "Starbucks Reserve", "Target Express", "CVS Health"][
          Math.floor(Math.random() * 4)
        ],
        merchantCategory: MERCHANT_CATEGORIES[Math.floor(Math.random() * 5)],
        location: ["New York, NY, USA", "Austin, TX, USA", "Seattle, WA, USA", "Chicago, IL, USA"][
          Math.floor(Math.random() * 4)
        ],
        txFrequency24h: 1 + Math.floor(Math.random() * 3),
        distanceFromPrevKm: Number((0.5 + Math.random() * 15).toFixed(1)),
        prevPattern: "Normal",
      },
      {
        amount: Number((850 + Math.random() * 1100).toFixed(2)),
        transactionTime: new Date().toISOString().slice(0, 16),
        merchantName: ["Farfetch Boutique", "Newegg Direct", "Emirates Travel"][Math.floor(Math.random() * 3)],
        merchantCategory: MERCHANT_CATEGORIES[6 + Math.floor(Math.random() * 3)],
        location: ["London, UK", "Toronto, Canada", "Singapore"][Math.floor(Math.random() * 3)],
        txFrequency24h: 4 + Math.floor(Math.random() * 4),
        distanceFromPrevKm: Math.round(300 + Math.random() * 1200),
        prevPattern: PREV_PATTERNS[1 + Math.floor(Math.random() * 2)],
      },
      {
        amount: Number((3200 + Math.random() * 4800).toFixed(2)),
        transactionTime: `${new Date().toISOString().slice(0, 10)}T02:18`,
        merchantName: ["BitVault OTC", "Global Wire Express", "Nordic Coin Swap"][Math.floor(Math.random() * 3)],
        merchantCategory: MERCHANT_CATEGORIES[9 + Math.floor(Math.random() * 3)],
        location: ["Lagos, Nigeria (VPN)", "Offshore Proxy, Cayman", "Unknown VPN Node"][
          Math.floor(Math.random() * 3)
        ],
        txFrequency24h: 10 + Math.floor(Math.random() * 9),
        distanceFromPrevKm: Math.round(4500 + Math.random() * 5500),
        prevPattern: PREV_PATTERNS[3 + Math.floor(Math.random() * 2)],
      },
    ];

    const roll = Math.random();
    const chosen = roll < 0.62 ? scenarios[0] : roll < 0.85 ? scenarios[1] : scenarios[2];
    return analyzeTransactionSimulated(chosen);
  }, [analyzeTransactionSimulated]);

  const updateTransactionStatus = useCallback((id: string, status: TransactionStatus) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }, []);

  const bulkUpdateTransactionStatus = useCallback((ids: string[], status: TransactionStatus) => {
    const idSet = new Set(ids);
    setTransactions((prev) => prev.map((t) => (idSet.has(t.id) ? { ...t, status } : t)));
  }, []);

  const deleteTransactions = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    setTransactions((prev) => prev.filter((t) => !idSet.has(t.id)));
  }, []);

  const updateAlertStatus = useCallback((id: string, status: AlertStatus) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const updateAlertNote = useCallback((id: string, notes: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, notes } : a)));
  }, []);

  const markAllOpenAlertsReviewed = useCallback(() => {
    let changed = 0;
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.status === "Open" || a.status === "Under Review") {
          changed += 1;
          return { ...a, status: "Reviewed" };
        }
        return a;
      })
    );
    return changed;
  }, []);

  const updateSettings = useCallback((updater: (prev: UserSettingsState) => UserSettingsState) => {
    setSettings((prev) => updater(prev));
  }, []);

  const resetDemoData = useCallback(() => {
    setTransactions(MOCK_TRANSACTIONS);
    setAlerts(MOCK_ALERTS);
    setSettings(DEFAULT_USER_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEYS.transactions);
      localStorage.removeItem(STORAGE_KEYS.alerts);
      localStorage.removeItem(STORAGE_KEYS.settings);
    } catch {
      // ignore
    }
  }, []);

  return (
    <CreditGuardContext.Provider
      value={{
        transactions,
        alerts,
        settings,
        hydrated,
        analyzeTransactionSimulated,
        analyzeBatchSimulated,
        simulateLiveStreamEvent,
        updateTransactionStatus,
        bulkUpdateTransactionStatus,
        deleteTransactions,
        updateAlertStatus,
        updateAlertNote,
        markAllOpenAlertsReviewed,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </CreditGuardContext.Provider>
  );
}

export function useCreditGuard(): CreditGuardContextValue {
  const ctx = useContext(CreditGuardContext);
  if (!ctx) throw new Error("useCreditGuard must be used within CreditGuardProvider");
  return ctx;
}
