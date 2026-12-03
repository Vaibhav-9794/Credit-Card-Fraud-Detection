import type { Metadata } from "next";
import "./globals.css";
import { CreditGuardProvider } from "@/components/creditguard-context";
import { ToastProvider } from "@/components/ToastNotification";

export const metadata: Metadata = {
  title: "CreditGuard AI – Credit Card Fraud Detection System",
  description:
    "Interactive fintech cybersecurity dashboard prototype for credit card fraud monitoring, risk scoring simulation, and analytics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-navy-950 font-sans text-slate-100 antialiased selection:bg-violet-500/30 selection:text-white">
        <ToastProvider>
          <CreditGuardProvider>{children}</CreditGuardProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
