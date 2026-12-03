import type {
  FraudAlertItem,
  FraudAnalysisInput,
  FraudSimulationResult,
  PredictionOutcome,
  RiskLevel,
  SimulatedReason,
  TransactionItem,
  TransactionStatus,
  UserSettingsState,
} from "@/lib/types";

export const MERCHANT_CATEGORIES = [
  "Grocery & Supermarket",
  "Dining & Restaurants",
  "Gas & Fuel",
  "Utilities",
  "Healthcare",
  "Entertainment",
  "Online Retail",
  "Electronics",
  "Travel & Airlines",
  "Luxury Goods",
  "Crypto & Digital Assets",
  "Wire / Money Transfer",
];

export const PREV_PATTERNS = [
  "Normal",
  "New Merchant",
  "High Spend Spike",
  "Rapid Velocity Burst",
  "Cross-Border Anomaly",
];

export const MOCK_TRANSACTIONS: TransactionItem[] = [
  {
    id: "TXN-2026-9041",
    amount: 5890.0,
    dateTime: "2026-12-03T02:14:00Z",
    merchant: "Apex Crypto OTC",
    merchantCategory: "Crypto & Digital Assets",
    location: "Lagos, Nigeria (VPN)",
    txFrequency24h: 14,
    distanceFromPrevKm: 8420,
    prevPattern: "Cross-Border Anomaly",
    fraudProbability: 0.94,
    riskScore: 94,
    riskLevel: "Critical",
    prediction: "Fraudulent",
    status: "Blocked",
    recommendedAction: "Block transaction immediately, freeze card token, and send urgent cardholder verification.",
    reasons: [
      { factor: "Cross-Border Distance Jump", impact: "high_risk", deltaPercent: 34, detail: "8,420 km distance shift from previous activity." },
      { factor: "High-Risk Merchant Category", impact: "high_risk", deltaPercent: 28, detail: "Crypto & Digital Assets carries elevated irreversible fraud risk." },
      { factor: "24h Velocity Burst", impact: "high_risk", deltaPercent: 21, detail: "14 transactions recorded within 24 hours." },
    ],
  },
  {
    id: "TXN-2026-9040",
    amount: 4250.0,
    dateTime: "2026-12-03T01:48:00Z",
    merchant: "Global Wire Express",
    merchantCategory: "Wire / Money Transfer",
    location: "Offshore Proxy, Cayman",
    txFrequency24h: 11,
    distanceFromPrevKm: 6750,
    prevPattern: "Rapid Velocity Burst",
    fraudProbability: 0.89,
    riskScore: 89,
    riskLevel: "Critical",
    prediction: "Fraudulent",
    status: "Blocked",
    recommendedAction: "Block settlement and escalate to Tier-2 fraud investigations.",
    reasons: [
      { factor: "Rapid Velocity Burst", impact: "high_risk", deltaPercent: 31, detail: "11 transactions triggered inside a compressed window." },
      { factor: "Wire / Money Transfer", impact: "high_risk", deltaPercent: 27, detail: "Irreversible transfer category flagged by policy." },
    ],
  },
  {
    id: "TXN-2026-9039",
    amount: 1340.0,
    dateTime: "2026-12-02T23:32:00Z",
    merchant: "Farfetch Boutique",
    merchantCategory: "Luxury Goods",
    location: "London, UK",
    txFrequency24h: 5,
    distanceFromPrevKm: 740,
    prevPattern: "New Merchant",
    fraudProbability: 0.56,
    riskScore: 56,
    riskLevel: "Medium",
    prediction: "Suspicious",
    status: "Flagged",
    recommendedAction: "Hold for step-up 3DS / biometric OTP confirmation before clearing.",
    reasons: [
      { factor: "New Luxury Merchant", impact: "moderate_risk", deltaPercent: 22, detail: "First-time luxury purchase above historical median." },
      { factor: "Late-Night Window", impact: "moderate_risk", deltaPercent: 14, detail: "Transaction occurred at 23:32 UTC." },
    ],
  },
  {
    id: "TXN-2026-9038",
    amount: 84.3,
    dateTime: "2026-12-02T18:15:00Z",
    merchant: "Whole Foods Market",
    merchantCategory: "Grocery & Supermarket",
    location: "New York, NY, USA",
    txFrequency24h: 2,
    distanceFromPrevKm: 2.4,
    prevPattern: "Normal",
    fraudProbability: 0.04,
    riskScore: 4,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve automatically under standard continuous monitoring.",
    reasons: [
      { factor: "Consistent Local Pattern", impact: "protective", deltaPercent: -18, detail: "Merchant category and proximity match normal baseline." },
    ],
  },
  {
    id: "TXN-2026-9037",
    amount: 3190.0,
    dateTime: "2026-12-02T03:09:00Z",
    merchant: "ElectroWholesale Pro",
    merchantCategory: "Electronics",
    location: "Kyiv, Ukraine",
    txFrequency24h: 13,
    distanceFromPrevKm: 7510,
    prevPattern: "Cross-Border Anomaly",
    fraudProbability: 0.87,
    riskScore: 87,
    riskLevel: "Critical",
    prediction: "Fraudulent",
    status: "Blocked",
    recommendedAction: "Decline authorization and rotate virtual card credentials.",
    reasons: [
      { factor: "Cross-Border Anomaly", impact: "high_risk", deltaPercent: 35, detail: "Unrecognized international electronics reseller." },
    ],
  },
  {
    id: "TXN-2026-9036",
    amount: 890.0,
    dateTime: "2026-12-01T22:50:00Z",
    merchant: "Newegg Direct",
    merchantCategory: "Electronics",
    location: "Toronto, Canada",
    txFrequency24h: 6,
    distanceFromPrevKm: 540,
    prevPattern: "High Spend Spike",
    fraudProbability: 0.62,
    riskScore: 62,
    riskLevel: "High",
    prediction: "Suspicious",
    status: "Under Review",
    recommendedAction: "Queue for analyst review and verify shipping address consistency.",
    reasons: [
      { factor: "High Spend Spike", impact: "moderate_risk", deltaPercent: 24, detail: "Spend exceeds 30-day category average by 3.4x." },
    ],
  },
  {
    id: "TXN-2026-9035",
    amount: 14.75,
    dateTime: "2026-12-01T14:12:00Z",
    merchant: "Blue Bottle Coffee",
    merchantCategory: "Dining & Restaurants",
    location: "San Francisco, CA, USA",
    txFrequency24h: 2,
    distanceFromPrevKm: 1.1,
    prevPattern: "Normal",
    fraudProbability: 0.03,
    riskScore: 3,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve transaction normally.",
    reasons: [
      { factor: "Routine Micro-Transaction", impact: "protective", deltaPercent: -15, detail: "Low amount at recurring domestic merchant." },
    ],
  },
  {
    id: "TXN-2026-9034",
    amount: 52.1,
    dateTime: "2026-12-01T11:30:00Z",
    merchant: "Shell Station #412",
    merchantCategory: "Gas & Fuel",
    location: "Austin, TX, USA",
    txFrequency24h: 1,
    distanceFromPrevKm: 7.8,
    prevPattern: "Normal",
    fraudProbability: 0.06,
    riskScore: 6,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve transaction normally.",
    reasons: [
      { factor: "Normal Domestic Travel", impact: "protective", deltaPercent: -12, detail: "Consistent with cardholder commute radius." },
    ],
  },
  {
    id: "TXN-2026-9033",
    amount: 2740.0,
    dateTime: "2026-11-30T04:05:00Z",
    merchant: "Dubai Duty Free",
    merchantCategory: "Luxury Goods",
    location: "Dubai, UAE",
    txFrequency24h: 7,
    distanceFromPrevKm: 4100,
    prevPattern: "Cross-Border Anomaly",
    fraudProbability: 0.78,
    riskScore: 78,
    riskLevel: "High",
    prediction: "Fraudulent",
    status: "Blocked",
    recommendedAction: "Block transaction and confirm international travel itinerary with cardholder.",
    reasons: [
      { factor: "Cross-Border Luxury Purchase", impact: "high_risk", deltaPercent: 29, detail: "High-value luxury charge 4,100 km from prior city." },
    ],
  },
  {
    id: "TXN-2026-9032",
    amount: 164.0,
    dateTime: "2026-11-29T16:40:00Z",
    merchant: "ConEd Utilities",
    merchantCategory: "Utilities",
    location: "New York, NY, USA",
    txFrequency24h: 1,
    distanceFromPrevKm: 0.4,
    prevPattern: "Normal",
    fraudProbability: 0.02,
    riskScore: 2,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve recurring utility settlement.",
    reasons: [
      { factor: "Verified Utility Biller", impact: "protective", deltaPercent: -20, detail: "Predictable monthly utility billing pattern." },
    ],
  },
  {
    id: "TXN-2026-9031",
    amount: 645.0,
    dateTime: "2026-11-28T23:18:00Z",
    merchant: "Ticketmaster Resale",
    merchantCategory: "Entertainment",
    location: "Chicago, IL, USA",
    txFrequency24h: 6,
    distanceFromPrevKm: 280,
    prevPattern: "Rapid Velocity Burst",
    fraudProbability: 0.48,
    riskScore: 48,
    riskLevel: "Medium",
    prediction: "Suspicious",
    status: "Flagged",
    recommendedAction: "Trigger one-time SMS/App verification before finalizing ticket purchase.",
    reasons: [
      { factor: "Elevated 24h Frequency", impact: "moderate_risk", deltaPercent: 18, detail: "6 transactions within 24 hours on secondary ticket exchange." },
    ],
  },
  {
    id: "TXN-2026-9030",
    amount: 389.0,
    dateTime: "2026-11-27T13:25:00Z",
    merchant: "Delta Air Lines",
    merchantCategory: "Travel & Airlines",
    location: "Atlanta, GA, USA",
    txFrequency24h: 2,
    distanceFromPrevKm: 19.0,
    prevPattern: "Normal",
    fraudProbability: 0.14,
    riskScore: 14,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve under standard airline merchant profile.",
    reasons: [
      { factor: "Established Airline Carrier", impact: "protective", deltaPercent: -10, detail: "Low velocity and domestic booking origin." },
    ],
  },
  {
    id: "TXN-2026-9029",
    amount: 5490.0,
    dateTime: "2026-11-25T01:55:00Z",
    merchant: "Luxury Watch Hub",
    merchantCategory: "Luxury Goods",
    location: "Moscow, Russia",
    txFrequency24h: 10,
    distanceFromPrevKm: 7800,
    prevPattern: "Cross-Border Anomaly",
    fraudProbability: 0.92,
    riskScore: 92,
    riskLevel: "Critical",
    prediction: "Fraudulent",
    status: "Blocked",
    recommendedAction: "Block card immediately and initiate fraud dispute workflow.",
    reasons: [
      { factor: "High-Risk Jurisdiction + Luxury Spend", impact: "high_risk", deltaPercent: 39, detail: "High-value watch purchase from high-risk region." },
    ],
  },
  {
    id: "TXN-2026-9028",
    amount: 118.4,
    dateTime: "2026-11-24T17:10:00Z",
    merchant: "Trader Joe's",
    merchantCategory: "Grocery & Supermarket",
    location: "Seattle, WA, USA",
    txFrequency24h: 1,
    distanceFromPrevKm: 3.9,
    prevPattern: "Normal",
    fraudProbability: 0.05,
    riskScore: 5,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve transaction normally.",
    reasons: [
      { factor: "Baseline Grocery Spend", impact: "protective", deltaPercent: -16, detail: "Normal spending amount and local merchant." },
    ],
  },
  {
    id: "TXN-2026-9027",
    amount: 480.0,
    dateTime: "2026-11-22T02:40:00Z",
    merchant: "Steam Digital Wallet",
    merchantCategory: "Entertainment",
    location: "Singapore",
    txFrequency24h: 8,
    distanceFromPrevKm: 1320,
    prevPattern: "Rapid Velocity Burst",
    fraudProbability: 0.59,
    riskScore: 59,
    riskLevel: "Medium",
    prediction: "Suspicious",
    status: "Under Review",
    recommendedAction: "Require 2FA challenge for digital wallet top-up.",
    reasons: [
      { factor: "Digital Wallet Velocity", impact: "moderate_risk", deltaPercent: 21, detail: "8 consecutive digital purchases within 24 hours." },
    ],
  },
  {
    id: "TXN-2026-9026",
    amount: 215.5,
    dateTime: "2026-11-20T15:05:00Z",
    merchant: "Home Depot",
    merchantCategory: "Online Retail",
    location: "Dallas, TX, USA",
    txFrequency24h: 1,
    distanceFromPrevKm: 11.4,
    prevPattern: "Normal",
    fraudProbability: 0.11,
    riskScore: 11,
    riskLevel: "Low",
    prediction: "Legitimate",
    status: "Approved",
    recommendedAction: "Approve transaction normally.",
    reasons: [
      { factor: "Consistent Domestic Retail", impact: "protective", deltaPercent: -11, detail: "Domestic retail order with normal frequency." },
    ],
  },
];

export const MOCK_ALERTS: FraudAlertItem[] = [
  {
    id: "ALT-4091",
    transactionId: "TXN-2026-9041",
    title: "Critical Risk: Apex Crypto OTC ($5,890.00)",
    description: "VPN-masked cross-border crypto exchange purchase 8,420 km from prior activity with 14 tx/24h velocity.",
    alertType: "High-Risk Transaction",
    severity: "Critical",
    status: "Open",
    merchant: "Apex Crypto OTC",
    location: "Lagos, Nigeria (VPN)",
    amount: 5890.0,
    riskScore: 94,
    createdAt: "2026-12-03T02:14:00Z",
  },
  {
    id: "ALT-4090",
    transactionId: "TXN-2026-9040",
    title: "Critical Risk: Global Wire Express ($4,250.00)",
    description: "Detected 11 rapid transfer attempts within 24h targeting offshore proxy endpoint.",
    alertType: "Multiple Rapid Transactions",
    severity: "Critical",
    status: "Open",
    merchant: "Global Wire Express",
    location: "Offshore Proxy, Cayman",
    amount: 4250.0,
    riskScore: 89,
    createdAt: "2026-12-03T01:48:00Z",
  },
  {
    id: "ALT-4089",
    transactionId: "TXN-2026-9037",
    title: "Critical Risk: ElectroWholesale Pro ($3,190.00)",
    description: "Large late-night electronics order 7,510 km outside cardholder home corridor.",
    alertType: "Large Transaction Alert",
    severity: "Critical",
    status: "Under Review",
    merchant: "ElectroWholesale Pro",
    location: "Kyiv, Ukraine",
    amount: 3190.0,
    riskScore: 87,
    createdAt: "2026-12-02T03:09:00Z",
  },
  {
    id: "ALT-4088",
    transactionId: "TXN-2026-9033",
    title: "High Risk: Dubai Duty Free ($2,740.00)",
    description: "Cross-border luxury retail spend spike detected at 04:05 UTC without travel notice.",
    alertType: "Unusual Spending Pattern",
    severity: "High",
    status: "Open",
    merchant: "Dubai Duty Free",
    location: "Dubai, UAE",
    amount: 2740.0,
    riskScore: 78,
    createdAt: "2026-11-30T04:05:00Z",
  },
  {
    id: "ALT-4087",
    transactionId: "TXN-2026-9036",
    title: "High Risk: Newegg Direct ($890.00)",
    description: "High spend spike 3.4x above cardholder 30-day electronics average.",
    alertType: "Unusual Spending Pattern",
    severity: "High",
    status: "Under Review",
    merchant: "Newegg Direct",
    location: "Toronto, Canada",
    amount: 890.0,
    riskScore: 62,
    createdAt: "2026-12-01T22:50:00Z",
  },
  {
    id: "ALT-4086",
    transactionId: "TXN-2026-9039",
    title: "Medium Risk: Farfetch Boutique ($1,340.00)",
    description: "New international luxury merchant charge flagged for 3DS verification.",
    alertType: "Suspicious Activity",
    severity: "Medium",
    status: "Open",
    merchant: "Farfetch Boutique",
    location: "London, UK",
    amount: 1340.0,
    riskScore: 56,
    createdAt: "2026-12-02T23:32:00Z",
  },
  {
    id: "ALT-4085",
    transactionId: "TXN-2026-9027",
    title: "Medium Risk: Steam Digital Wallet ($480.00)",
    description: "8 consecutive digital wallet transactions within 24h window.",
    alertType: "Multiple Rapid Transactions",
    severity: "Medium",
    status: "Reviewed",
    merchant: "Steam Digital Wallet",
    location: "Singapore",
    amount: 480.0,
    riskScore: 59,
    createdAt: "2026-11-22T02:40:00Z",
  },
  {
    id: "ALT-4084",
    transactionId: "TXN-2026-9030",
    title: "Low Risk Notice: Delta Air Lines ($389.00)",
    description: "Minor travel deviation verified against historical airline purchases.",
    alertType: "Suspicious Activity",
    severity: "Low",
    status: "Reviewed",
    merchant: "Delta Air Lines",
    location: "Atlanta, GA, USA",
    amount: 389.0,
    riskScore: 14,
    createdAt: "2026-11-27T13:25:00Z",
  },
];

export const MOCK_TRENDS_BY_TIMEFRAME = {
  daily: [
    { label: "Nov 27", legitimate: 142, suspicious: 7, fraudulent: 3, fraudRate: 2.0, detectionRate: 6.6, volume: 38400 },
    { label: "Nov 28", legitimate: 158, suspicious: 9, fraudulent: 4, fraudRate: 2.3, detectionRate: 7.6, volume: 42150 },
    { label: "Nov 29", legitimate: 134, suspicious: 6, fraudulent: 2, fraudRate: 1.4, detectionRate: 5.6, volume: 35900 },
    { label: "Nov 30", legitimate: 166, suspicious: 11, fraudulent: 5, fraudRate: 2.7, detectionRate: 8.8, volume: 48700 },
    { label: "Dec 01", legitimate: 175, suspicious: 8, fraudulent: 4, fraudRate: 2.1, detectionRate: 6.4, volume: 46300 },
    { label: "Dec 02", legitimate: 184, suspicious: 12, fraudulent: 6, fraudRate: 3.0, detectionRate: 8.9, volume: 53400 },
    { label: "Dec 03", legitimate: 162, suspicious: 10, fraudulent: 5, fraudRate: 2.8, detectionRate: 8.5, volume: 49850 },
  ],
  weekly: [
    { label: "W44", legitimate: 910, suspicious: 38, fraudulent: 18, fraudRate: 1.9, detectionRate: 5.8, volume: 245000 },
    { label: "W45", legitimate: 985, suspicious: 44, fraudulent: 21, fraudRate: 2.0, detectionRate: 6.2, volume: 268400 },
    { label: "W46", legitimate: 1040, suspicious: 52, fraudulent: 24, fraudRate: 2.2, detectionRate: 6.8, volume: 289100 },
    { label: "W47", legitimate: 1120, suspicious: 61, fraudulent: 29, fraudRate: 2.4, detectionRate: 7.4, volume: 314800 },
    { label: "W48", legitimate: 1185, suspicious: 63, fraudulent: 31, fraudRate: 2.4, detectionRate: 7.3, volume: 332500 },
  ],
  monthly: [
    { label: "Jul 2026", legitimate: 3820, suspicious: 150, fraudulent: 72, fraudRate: 1.8, detectionRate: 5.5, volume: 1020000 },
    { label: "Aug 2026", legitimate: 4050, suspicious: 168, fraudulent: 81, fraudRate: 1.9, detectionRate: 5.8, volume: 1110000 },
    { label: "Sep 2026", legitimate: 4190, suspicious: 185, fraudulent: 89, fraudRate: 2.0, detectionRate: 6.1, volume: 1185000 },
    { label: "Oct 2026", legitimate: 4480, suspicious: 204, fraudulent: 96, fraudRate: 2.0, detectionRate: 6.3, volume: 1264000 },
    { label: "Nov 2026", legitimate: 4710, suspicious: 228, fraudulent: 109, fraudRate: 2.2, detectionRate: 6.7, volume: 1348000 },
    { label: "Dec 2026", legitimate: 4920, suspicious: 242, fraudulent: 118, fraudRate: 2.2, detectionRate: 6.8, volume: 1412000 },
  ],
};

export const MOCK_DEMO_MODEL_METRICS = {
  bannerNote: "DEMO / SIMULATED BENCHMARK DATA — Frontend UI demonstration metrics (no backend ML model connected).",
  modelName: "Random Forest Benchmark (Simulated Demo Profile)",
  accuracy: 99.14,
  precision: 91.8,
  recall: 88.4,
  f1Score: 90.07,
  rocAuc: 0.984,
  prAuc: 0.912,
  confusionMatrix: {
    tn: 4862,
    fp: 13,
    fn: 15,
    tp: 110,
  },
  featureImportance: [
    { feature: "Cross-Border Distance", weight: 0.27 },
    { feature: "24h Velocity Burst", weight: 0.22 },
    { feature: "Transaction Amount", weight: 0.19 },
    { feature: "Previous Pattern", weight: 0.15 },
    { feature: "Merchant Category", weight: 0.11 },
    { feature: "Late-Night Window", weight: 0.06 },
  ],
};

export const DEFAULT_USER_SETTINGS: UserSettingsState = {
  profile: {
    fullName: "Elena Vance",
    email: "elena.vance@creditguard.ai",
    role: "Lead Fraud Analyst",
    department: "Global Payment Risk Operations",
  },
  theme: {
    accentPreset: "purple-blue",
    compactMode: false,
    reducedMotion: false,
  },
  notifications: {
    criticalAlertToast: true,
    suspiciousDigest: true,
    velocityAlerts: true,
    alertThreshold: 65,
  },
  account: {
    twoFactorEnabled: true,
    sessionTimeoutMinutes: 30,
    maskLocations: false,
  },
};

export function runSimulatedFraudScoring(input: FraudAnalysisInput): FraudSimulationResult {
  const reasons: SimulatedReason[] = [];
  let score = 6;

  // Amount contribution
  if (input.amount >= 3000) {
    score += 28;
    reasons.push({
      factor: "High Transaction Amount",
      impact: "high_risk",
      deltaPercent: 28,
      detail: `Amount ($${input.amount.toLocaleString()}) exceeds high-value threshold ($3,000+).`,
    });
  } else if (input.amount >= 900) {
    score += 14;
    reasons.push({
      factor: "Elevated Spend Volume",
      impact: "moderate_risk",
      deltaPercent: 14,
      detail: `Amount ($${input.amount.toLocaleString()}) is above typical daily card spend.`,
    });
  } else {
    reasons.push({
      factor: "Normal Transaction Amount",
      impact: "protective",
      deltaPercent: -8,
      detail: `Amount ($${input.amount.toLocaleString()}) falls within standard everyday spending.`,
    });
  }

  // Distance contribution
  if (input.distanceFromPrevKm >= 1500) {
    score += 26;
    reasons.push({
      factor: "Extreme Geographic Jump",
      impact: "high_risk",
      deltaPercent: 26,
      detail: `Simulated ${input.distanceFromPrevKm.toLocaleString()} km shift since previous transaction.`,
    });
  } else if (input.distanceFromPrevKm >= 250) {
    score += 13;
    reasons.push({
      factor: "Regional Travel Shift",
      impact: "moderate_risk",
      deltaPercent: 13,
      detail: `${input.distanceFromPrevKm.toLocaleString()} km distance from prior location.`,
    });
  }

  // Velocity contribution
  if (input.txFrequency24h >= 9) {
    score += 22;
    reasons.push({
      factor: "Rapid 24h Transaction Velocity",
      impact: "high_risk",
      deltaPercent: 22,
      detail: `${input.txFrequency24h} transactions in 24 hours indicates potential card testing or burst.`,
    });
  } else if (input.txFrequency24h >= 5) {
    score += 10;
    reasons.push({
      factor: "Elevated 24h Frequency",
      impact: "moderate_risk",
      deltaPercent: 10,
      detail: `${input.txFrequency24h} transactions recorded in the past 24h.`,
    });
  }

  // Category contribution
  const highRiskCats = new Set(["Crypto & Digital Assets", "Wire / Money Transfer", "Luxury Goods"]);
  const medRiskCats = new Set(["Electronics", "Travel & Airlines", "Online Retail"]);
  if (highRiskCats.has(input.merchantCategory)) {
    score += 18;
    reasons.push({
      factor: "High-Exposure Merchant Category",
      impact: "high_risk",
      deltaPercent: 18,
      detail: `'${input.merchantCategory}' is historically targeted in unauthorized CNP activity.`,
    });
  } else if (medRiskCats.has(input.merchantCategory)) {
    score += 8;
    reasons.push({
      factor: "Moderate-Risk Category",
      impact: "moderate_risk",
      deltaPercent: 8,
      detail: `'${input.merchantCategory}' carries moderate chargeback exposure.`,
    });
  }

  // Previous pattern contribution
  if (input.prevPattern === "Cross-Border Anomaly" || input.prevPattern === "Rapid Velocity Burst") {
    score += 18;
    reasons.push({
      factor: `Pattern: ${input.prevPattern}`,
      impact: "high_risk",
      deltaPercent: 18,
      detail: `Simulated behavioral signal '${input.prevPattern}' strongly elevates risk.`,
    });
  } else if (input.prevPattern === "High Spend Spike" || input.prevPattern === "New Merchant") {
    score += 9;
    reasons.push({
      factor: `Pattern: ${input.prevPattern}`,
      impact: "moderate_risk",
      deltaPercent: 9,
      detail: `Simulated pattern '${input.prevPattern}' indicates deviation from baseline.`,
    });
  }

  // Location & Late-night check
  const locLower = input.location.toLowerCase();
  if (["vpn", "proxy", "offshore", "unknown", "lagos", "kyiv", "moscow", "cayman"].some((t) => locLower.includes(t))) {
    score += 14;
    reasons.push({
      factor: "High-Risk Location / Proxy Signal",
      impact: "high_risk",
      deltaPercent: 14,
      detail: `Location '${input.location}' triggered simulated geo-anomaly rules.`,
    });
  }

  let hour = 12;
  if (input.transactionTime.includes("T")) {
    hour = new Date(input.transactionTime).getHours();
  } else if (input.transactionTime.includes(":")) {
    hour = parseInt(input.transactionTime.split(":")[0], 10) || 12;
  }
  if (hour >= 0 && hour <= 5) {
    score += 8;
    reasons.push({
      factor: "Late-Night Transaction Window",
      impact: "moderate_risk",
      deltaPercent: 8,
      detail: `Transaction occurred during overnight hours (${String(hour).padStart(2, "0")}:00).`,
    });
  }

  const riskScore = Math.max(2, Math.min(99, Math.round(score)));
  const fraudProbability = Number((riskScore / 100).toFixed(2));

  let prediction: PredictionOutcome = "Legitimate";
  let status: TransactionStatus = "Approved";
  let recommendedAction = "DEMO: Approve transaction automatically under standard continuous monitoring.";

  if (riskScore >= 70) {
    prediction = "Fraudulent";
    status = "Blocked";
    recommendedAction =
      "DEMO: Block transaction immediately, freeze virtual token, and send urgent cardholder verification.";
  } else if (riskScore >= 35) {
    prediction = "Suspicious";
    status = "Flagged";
    recommendedAction =
      "DEMO: Hold transaction for step-up 3DS / biometric OTP confirmation and queue for analyst review.";
  }

  let riskLevel: RiskLevel = "Low";
  if (riskScore >= 80) riskLevel = "Critical";
  else if (riskScore >= 60) riskLevel = "High";
  else if (riskScore >= 35) riskLevel = "Medium";

  const idSuffix = Math.floor(1000 + Math.random() * 8999);
  const transaction: TransactionItem = {
    id: `SIM-${new Date().getFullYear()}-${idSuffix}`,
    amount: input.amount,
    dateTime: input.transactionTime.includes("T") ? new Date(input.transactionTime).toISOString() : new Date().toISOString(),
    merchant: input.merchantName || "Simulated Merchant",
    merchantCategory: input.merchantCategory,
    location: input.location,
    txFrequency24h: input.txFrequency24h,
    distanceFromPrevKm: input.distanceFromPrevKm,
    prevPattern: input.prevPattern,
    fraudProbability,
    riskScore,
    riskLevel,
    prediction,
    status,
    recommendedAction,
    reasons: reasons.sort((a, b) => Math.abs(b.deltaPercent) - Math.abs(a.deltaPercent)).slice(0, 5),
    isSimulatedEntry: true,
  };

  return {
    transaction,
    fraudProbability,
    riskScore,
    riskLevel,
    prediction,
    recommendedAction,
    reasons: transaction.reasons,
  };
}
