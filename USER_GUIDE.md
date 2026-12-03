# CreditGuard AI – User Guide

Welcome to **CreditGuard AI**, an interactive fintech cybersecurity dashboard prototype for monitoring credit card transactions, simulating fraud risk analysis, triaging alerts, and exploring analytics.

> **Important Note:** This is a **frontend-only demonstration prototype**. All data, risk scores, model metrics, and predictions run locally in React state using mock/simulated logic—no real payment data, backend server, or live ML model is connected.

---

## 1. Starting the Website (in Visual Studio Code)

1. Open the **`Credit card fraud detection`** folder in **Visual Studio Code**.
2. Press **`F5`** (or go to **Run & Debug** → **`CreditGuard AI: Run Dev Server (F5)`**).
3. Wait for `Ready in ...` in the VS Code terminal—your browser will open **`http://localhost:3000`** automatically.
   - Alternative terminal command: `npm.cmd run dev` (from the workspace root).

---

## 2. Navigating the Interface

- **Left Sidebar:** Switch between the 6 core pages:
  - **Dashboard** (`/dashboard`)
  - **Fraud Detection** (`/fraud-detection`)
  - **Transactions** (`/transactions`)
  - **Fraud Alerts** (`/alerts`) — includes a live badge showing open/under-review alerts
  - **Analytics** (`/analytics`)
  - **Settings** (`/settings`)
- **Top Navbar:** Shows the current page title, a **Demo Prototype** indicator, a notification bell shortcut to **Fraud Alerts**, and a quick **Analyze Transaction** button. On mobile/narrow screens, tap the menu (`☰`) icon to open the sidebar drawer.

---

## 3. Page-by-Page Usage Guide

### Page 1: Dashboard (`/dashboard` or `/`)
Your executive overview of monitored payment activity:
- **KPI Cards:** Track *Total Transactions*, *Legitimate Transactions*, *Fraudulent Transactions*, *Fraud Detection Rate*, *Total Transaction Volume*, and *Potential Fraud Amount*.
- **Interactive Charts:** Hover over any slice, point, or bar in the **Fraud vs Legitimate Transactions** pie chart, **Transaction Trends** line chart, and **Fraud Detection Rate & Exposure Volume** area chart to inspect exact figures.
- **Recent Transactions:** Click **Inspect** on any row to view simulated risk drivers and recommended actions, or click **View All** to open the full Transactions page.
- **Reset Mock Data:** Click **Reset Mock Data** in the top-right header anytime to restore the initial sample dataset.

---

### Page 2: Fraud Detection (`/fraud-detection`)
Test how suspicious or legitimate transactions are scored in the UI:
1. **Enter Transaction Details** (or click one of the quick preset buttons at the top-right of the form):
   - **Legitimate Preset** — low-risk local grocery purchase
   - **Suspicious Preset** — elevated cross-border luxury purchase
   - **Fraudulent Preset** — high-risk overnight crypto/VPN burst
   - *Privacy Reminder:* Never enter real credit card numbers, CVVs, PINs, or banking passwords.
2. Review or customize the fields:
   - **Transaction Amount (USD)**
   - **Transaction Time**
   - **Merchant Name** & **Merchant Category**
   - **Transaction Location**
   - **Transaction Frequency (24h)**
   - **Distance from Previous Transaction (km)**
   - **Previous Transaction Pattern** (`Normal`, `New Merchant`, `High Spend Spike`, `Rapid Velocity Burst`, `Cross-Border Anomaly`)
3. Click **Analyze Transaction**.
4. After a brief loading animation, the **DEMO / SIMULATED RESULT** card on the right displays:
   - **Prediction Badge:** `Legitimate` (score < 35), `Suspicious` (35–69), or `Fraudulent` (70+)
   - **Risk Score (0–100)** & visual risk bar
   - **Fraud Probability (%)** & **Risk Level** (`Low`, `Medium`, `High`, `Critical`)
   - **Recommended Action** & **Simulated Risk Factors**
   - Click **Export JSON** to download the simulated report.
5. Every simulated check is automatically added to your **Dashboard**, **Transactions** table, and (when Risk Score ≥ 35) **Fraud Alerts** queue!

---

### Page 3: Transactions (`/transactions`)
Search, audit, and export transaction records:
- **Search:** Filter in real time by Transaction ID, merchant name, category, or location.
- **Filter Dropdowns:** Narrow down by **Prediction** (`Legitimate`, `Suspicious`, `Fraudulent`) and **Status** (`Approved`, `Under Review`, `Flagged`, `Blocked`).
- **Sort Columns:** Click **Amount**, **Date & Time**, or **Risk Score** column headers to toggle ascending/descending order.
- **Inspect & Update Status:** Click **Inspect** on any row to review full metadata and simulated risk drivers, then click `Approved`, `Under Review`, `Flagged`, or `Blocked` to update its status in local state.
- **Export CSV:** Click **Export CSV** in the top-right to download all currently filtered transactions as a `.csv` file.
- **Empty State:** If no rows match your filters, click **Reset Filters** to restore the full list.

---

### Page 4: Fraud Alerts (`/alerts`)
Triage high-risk and suspicious activity alerts:
- **Severity Summary Cards:** View counts for **Critical**, **High**, **Medium**, and **Low** alerts. Click any card to quickly filter the alert list by that severity (click again or use **Reset Alert Filters** to clear).
- **Status Filter:** Filter by `Open`, `Under Review`, `Reviewed`, or `Dismissed`.
- **Triage Actions:** On each alert card, use:
  - **Reviewing** — moves an alert to `Under Review`
  - **Mark as Reviewed** — marks the alert as `Reviewed` and shows a confirmation toast
  - **Dismiss** / **Reopen** — dismisses or reopens an alert as needed

---

### Page 5: Analytics (`/analytics`)
Explore multi-horizon trends and simulated benchmark metrics:
- **Timeframe Switcher:** Toggle between **Daily**, **Weekly**, and **Monthly** in the top-right to update the Fraud Trends chart.
- **Risk Distribution & Merchant Category Analysis:** Inspect volume vs. flagged risk percentage across merchant sectors (e.g., Crypto, Wire Transfer, Luxury Goods, Electronics, Grocery).
- **Demo Model Performance & Confusion Matrix:** View simulated benchmark metrics (*Recall*, *Precision*, *F1-Score*, *PR-AUC*, *ROC-AUC*, *Accuracy*), the 2×2 **Confusion Matrix** (`TN`, `FP`, `FN`, `TP`), and **Simulated Feature Weights** (clearly labeled as demo data).

---

### Page 6: Settings (`/settings`)
Customize your workspace preferences (persisted in local React state during your session):
- **User Profile UI:** Edit your Full Name, Email, Analyst Role, and Department, then click **Save Profile Changes** (updates the Sidebar profile card immediately).
- **Theme Settings:** Switch ambient glow presets (**Purple & Blue**, **Cyber Indigo**, **Emerald Shield**), toggle **Compact Interface Density**, or enable **Reduced Motion**.
- **Notification Preferences:** Toggle alert toast popups, suspicious activity digests, and adjust the **Alert Escalation Threshold** slider (`30–90`).
- **Account & Privacy Settings:** Toggle simulated MFA prompt and session idle timeout.
- **Reset All Demo Data:** Click **Reset All Demo Data** in the top-right to restore all transactions, alerts, and settings to their initial state.
