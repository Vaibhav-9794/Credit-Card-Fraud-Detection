"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { useCreditGuard } from "@/components/creditguard-context";

export function ShellLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useCreditGuard();

  const glowTop =
    settings.theme.accentPreset === "emerald-shield"
      ? "bg-emerald-500/15"
      : settings.theme.accentPreset === "cyber-indigo"
        ? "bg-indigo-600/20"
        : "bg-violet-600/15";

  const glowBottom =
    settings.theme.accentPreset === "emerald-shield"
      ? "bg-sky-500/15"
      : settings.theme.accentPreset === "cyber-indigo"
        ? "bg-cyan-500/15"
        : "bg-sky-500/12";

  return (
    <div
      data-theme={settings.theme.accentPreset}
      className={`min-h-screen bg-navy-950 text-slate-100 flex ${settings.theme.compactMode ? "text-[13px]" : ""}`}
    >
      <div className="pointer-events-none fixed inset-0 bg-cyber-grid bg-[size:42px_42px] opacity-40" />
      <div className={`pointer-events-none fixed -top-40 left-1/4 h-96 w-96 rounded-full blur-[140px] ${glowTop}`} />
      <div className={`pointer-events-none fixed bottom-0 right-1/5 h-96 w-96 rounded-full blur-[140px] ${glowBottom}`} />

      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Navbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <motion.main
          initial={settings.theme.reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: settings.theme.reducedMotion ? 0 : 0.25 }}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
