export type PredictionOutcome = "Legitimate" | "Suspicious" | "Fraudulent";
export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type TransactionStatus = "Approved" | "Under Review" | "Flagged" | "Blocked";
export type AlertSeverity = "Critical" | "High" | "Medium" | "Low";
export type AlertStatus = "Open" | "Under Review" | "Reviewed" | "Dismissed";

export interface SimulatedReason {
  factor: string;
  impact: "high_risk" | "moderate_risk" | "protective";
  deltaPercent: number;
  detail: string;
}

export interface TransactionItem {
  id: string;
  amount: number;
  dateTime: string;
  merchant: string;
  merchantCategory: string;
  location: string;
  txFrequency24h: number;
  distanceFromPrevKm: number;
  prevPattern: string;
  fraudProbability: number; // 0 to 1
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  prediction: PredictionOutcome;
  status: TransactionStatus;
  recommendedAction: string;
  reasons: SimulatedReason[];
  isSimulatedEntry?: boolean;
}

export interface FraudAlertItem {
  id: string;
  transactionId: string;
  title: string;
  description: string;
  alertType:
    | "High-Risk Transaction"
    | "Suspicious Activity"
    | "Unusual Spending Pattern"
    | "Multiple Rapid Transactions"
    | "Large Transaction Alert";
  severity: AlertSeverity;
  status: AlertStatus;
  merchant: string;
  location: string;
  amount: number;
  riskScore: number;
  createdAt: string;
  notes?: string;
}

export interface FraudAnalysisInput {
  amount: number;
  transactionTime: string;
  merchantName: string;
  merchantCategory: string;
  location: string;
  txFrequency24h: number;
  distanceFromPrevKm: number;
  prevPattern: string;
}

export interface FraudSimulationResult {
  transaction: TransactionItem;
  fraudProbability: number;
  riskScore: number;
  riskLevel: RiskLevel;
  prediction: PredictionOutcome;
  recommendedAction: string;
  reasons: SimulatedReason[];
}

export interface BatchSimulationSummary {
  totalProcessed: number;
  legitimateCount: number;
  suspiciousCount: number;
  fraudulentCount: number;
  totalAmount: number;
  potentialFraudAmount: number;
  results: TransactionItem[];
}

export interface UserSettingsState {
  profile: {
    fullName: string;
    email: string;
    role: string;
    department: string;
  };
  theme: {
    accentPreset: "purple-blue" | "cyber-indigo" | "emerald-shield";
    compactMode: boolean;
    reducedMotion: boolean;
  };
  notifications: {
    criticalAlertToast: boolean;
    suspiciousDigest: boolean;
    velocityAlerts: boolean;
    alertThreshold: number;
  };
  account: {
    twoFactorEnabled: boolean;
    sessionTimeoutMinutes: number;
    maskLocations: boolean;
  };
}
