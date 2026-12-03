# CreditGuard AI – Credit Card Fraud Detection System

🔗 **Live Website (GitHub Pages):** **[https://vaibhav-9794.github.io/Credit-Card-Fraud-Detection/](https://vaibhav-9794.github.io/Credit-Card-Fraud-Detection/)**

A modern fintech cybersecurity dashboard UI built strictly as a **frontend-only Next.js 15 application** using local React state (`localStorage`) and clearly labeled simulated/mock data.

## Tech Stack
- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS (dark navy theme, purple & electric blue accents, glassmorphism)
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Icons:** Lucide React

## Running in Visual Studio Code
1. Open the project folder in **Visual Studio Code**.
2. Press **`F5`** (or select **Run & Debug → `CreditGuard AI: Run Dev Server (F5)`**).
   - VS Code launches the Next.js dev server directly via Node.js (avoiding Windows PowerShell script policy issues) and opens `http://localhost:3000` automatically when ready.
3. Alternatively, open **Terminal → Run Task...** (`Ctrl+Shift+P` → `Tasks: Run Task`):
   - `CreditGuard: Start Dev Server`
   - `CreditGuard: Typecheck & Build` (`Ctrl+Shift+B`)
   - `CreditGuard: Install Dependencies`
4. Or from a Command Prompt / VS Code terminal at the workspace root:
   ```cmd
   npm.cmd run dev
   ```
   Then visit `http://localhost:3000`.

## Pages
1. **Dashboard** (`/dashboard`, `/`) — KPI cards, live stream simulator, Fraud vs Legitimate pie chart, Transaction Trends line chart, Fraud Detection area chart, and Recent Transactions table.
2. **Fraud Detection** (`/fraud-detection`) — Interactive transaction analysis form, presets, client-side Batch CSV Screening, and **DEMO / SIMULATED** risk score result card.
3. **Transactions** (`/transactions`) — Searchable, filterable, sortable transaction table with bulk actions, pagination, detail inspection modal, and frontend CSV export.
4. **Fraud Alerts** (`/alerts`) — Severity cards (Critical, High, Medium, Low), suspicious transaction cards, investigation notes, linked transaction inspection, and **Mark as Reviewed** interactions.
5. **Analytics** (`/analytics`) — Daily/Weekly/Monthly fraud trends, merchant category analysis, risk distribution, and clearly labeled **DEMO** model performance metrics & interactive confusion matrix.
6. **Settings** (`/settings`) — User profile UI, live theme customization, privacy location masking, notification preferences, and account settings backed by `localStorage`.
